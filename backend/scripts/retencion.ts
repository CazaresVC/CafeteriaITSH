import { conTransaccion, cerrarPool, query } from '../src/config/db';
import { env } from '../src/config/env';
import type { RowDataPacket } from 'mysql2/promise';

interface Conteo extends RowDataPacket {
  total: number;
}

const argumentos = process.argv.slice(2);
const confirmado = argumentos.includes('--confirm');
const indiceRevisor = argumentos.indexOf('--revisor');
const revisor = indiceRevisor >= 0 ? argumentos[indiceRevisor + 1] : undefined;

function fechaLimite(meses: number): string {
  const fecha = new Date();
  fecha.setMonth(fecha.getMonth() - meses);
  return fecha.toISOString().slice(0, 19).replace('T', ' ');
}

async function main(): Promise<void> {
  if (env.esProduccion) {
    throw new Error('La retención no puede ejecutarse contra producción');
  }
  if (argumentos.includes('--borrar')) {
    throw new Error('El borrado físico requiere revisión humana manual; no está automatizado');
  }
  if (confirmado && (!revisor || revisor.trim().length === 0)) {
    throw new Error('--confirm requiere --revisor <nombre>');
  }
  const dryRun = argumentos.includes('--dry-run') || !confirmado;
  const modo = dryRun ? 'revision' : 'anonimizar';

  const limites = {
    pedidos: fechaLimite(env.retencionPedidosMeses),
    notificaciones: fechaLimite(env.retencionNotificacionesMeses),
    cuentas: fechaLimite(env.retencionCuentasInactivasMeses),
    pagos: new Date(
      new Date().setFullYear(new Date().getFullYear() - env.retencionPagosAnios),
    )
      .toISOString()
      .slice(0, 19)
      .replace('T', ' '),
  };

  const consultas = {
    pedidos: `SELECT COUNT(*) AS total FROM pedido
               WHERE estado_id IN (SELECT id FROM estado_pedido WHERE nombre IN ('Entregado', 'Cancelado'))
                 AND creado_en < ?`,
    pagos: 'SELECT COUNT(*) AS total FROM pago WHERE fecha < ?',
    notificaciones: 'SELECT COUNT(*) AS total FROM notificacion WHERE fecha < ?',
    cuentas: `SELECT COUNT(*) AS total FROM usuario u
               WHERE u.eliminado_en IS NULL AND u.activo = 1 AND u.creado_en < ?
                 AND NOT EXISTS (
                   SELECT 1 FROM pedido p WHERE p.usuario_id = u.id AND p.creado_en >= ?
                 )`,
  };

  const [pedidos, pagos, notificaciones, cuentas] = await Promise.all([
    query<Conteo[]>(consultas.pedidos, [limites.pedidos]),
    query<Conteo[]>(consultas.pagos, [limites.pagos]),
    query<Conteo[]>(consultas.notificaciones, [limites.notificaciones]),
    query<Conteo[]>(consultas.cuentas, [limites.cuentas, limites.cuentas]),
  ]);

  const resumen = {
    modo,
    revisor: revisor ?? null,
    generadoEn: new Date().toISOString(),
    limites,
    candidatos: {
      pedidos: Number(pedidos[0]?.total ?? 0),
      pagos: Number(pagos[0]?.total ?? 0),
      notificaciones: Number(notificaciones[0]?.total ?? 0),
      cuentas: Number(cuentas[0]?.total ?? 0),
    },
    accion: modo === 'revision' ? 'solo_revision' : 'anonimizacion_autorizada',
    borradoFisico: 'requiere_revision_humana',
  };

  if (modo === 'anonimizar') {
    await conTransaccion(async (conn) => {
      await conn.execute(
        `UPDATE pedido SET cliente_nombre = NULL
          WHERE estado_id IN (SELECT id FROM estado_pedido WHERE nombre IN ('Entregado', 'Cancelado'))
            AND creado_en < ? AND cliente_nombre IS NOT NULL`,
        [limites.pedidos],
      );
      await conn.execute(
        `UPDATE notificacion SET detalle_error = NULL
          WHERE fecha < ? AND detalle_error IS NOT NULL`,
        [limites.notificaciones],
      );
      await conn.execute(
        `INSERT INTO auditoria_privacidad (accion, detalles, realizado_por)
         VALUES ('retencion', JSON_OBJECT('resumen', JSON.stringify(?), 'revisor', ?), NULL)`,
        [JSON.stringify(resumen), revisor ?? null],
      );
    });
  }

  process.stdout.write(`${JSON.stringify(resumen, null, 2)}\n`);
}

main()
  .catch((error: unknown) => {
    const mensaje = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Error de retención: ${mensaje}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cerrarPool();
  });
