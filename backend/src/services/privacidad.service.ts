import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { conTransaccion, query } from '../config/db';
import { env } from '../config/env';
import { ErrorSolicitud, ErrorValidacion } from '../utils/errors';
import { hashPassword } from '../utils/password';

interface FilaBase extends RowDataPacket {
  id: number;
}

interface FilaUsuario extends RowDataPacket {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  activo: number;
  creadoEn: string;
  eliminadoEn: string | null;
}

interface FilaConsentimiento extends RowDataPacket {
  tipo: string;
  version: string;
  aceptadoEn: string;
  revocadoEn: string | null;
}

interface FilaPedido extends RowDataPacket {
  id: number;
  numero: string;
  estado: string;
  total: string | number;
  creadoEn: string;
}

interface FilaPago extends RowDataPacket {
  id: number;
  pedidoNumero: string;
  metodo: string;
  monto: string | number;
  fecha: string;
}

interface FilaNotificacion extends RowDataPacket {
  id: number;
  pedidoNumero: string;
  tipo: string;
  estadoEnvio: string;
  fecha: string;
}

export interface ConsentimientoPublico {
  tipo: string;
  version: string;
  aceptadoEn: string | null;
  revocadoEn: string | null;
}

export async function exportar(usuarioId: number) {
  const [usuarios, consentimientos, pedidos, pagos, notificaciones] = await Promise.all([
    query<FilaUsuario[]>(
      `SELECT id, nombre, correo, rol, activo, creado_en AS creadoEn,
              eliminado_en AS eliminadoEn
         FROM usuario WHERE id = ? LIMIT 1`,
      [usuarioId],
    ),
    query<FilaConsentimiento[]>(
      `SELECT tipo, version, aceptado_en AS aceptadoEn, revocado_en AS revocadoEn
         FROM consentimiento WHERE usuario_id = ? ORDER BY aceptado_en DESC`,
      [usuarioId],
    ),
    query<FilaPedido[]>(
      `SELECT pe.id, pe.numero, e.nombre AS estado, pe.total, pe.creado_en AS creadoEn
         FROM pedido pe JOIN estado_pedido e ON e.id = pe.estado_id
        WHERE pe.usuario_id = ? ORDER BY pe.creado_en DESC`,
      [usuarioId],
    ),
    query<FilaPago[]>(
      `SELECT g.id, pe.numero AS pedidoNumero, g.metodo, g.monto, g.fecha
         FROM pago g JOIN pedido pe ON pe.id = g.pedido_id
        WHERE pe.usuario_id = ? ORDER BY g.fecha DESC`,
      [usuarioId],
    ),
    query<FilaNotificacion[]>(
      `SELECT n.id, pe.numero AS pedidoNumero, n.tipo, n.estado_envio AS estadoEnvio, n.fecha
         FROM notificacion n JOIN pedido pe ON pe.id = n.pedido_id
        WHERE pe.usuario_id = ? ORDER BY n.fecha DESC`,
      [usuarioId],
    ),
  ]);

  const usuario = usuarios[0];
  if (!usuario) {
    throw new ErrorSolicitud('DATOS_NO_DISPONIBLES', 'No hay datos para exportar');
  }

  return {
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      activo: Boolean(usuario.activo),
      creadoEn: usuario.creadoEn,
      eliminadoEn: usuario.eliminadoEn,
    },
    consentimientos: consentimientos.map((fila) => ({
      tipo: fila.tipo,
      version: fila.version,
      aceptadoEn: fila.aceptadoEn,
      revocadoEn: fila.revocadoEn,
    })),
    pedidos: pedidos.map((fila) => ({
      id: fila.id,
      numero: fila.numero,
      estado: fila.estado,
      total: Number(fila.total),
      creadoEn: fila.creadoEn,
    })),
    pagos: pagos.map((fila) => ({
      id: fila.id,
      pedidoNumero: fila.pedidoNumero,
      metodo: fila.metodo,
      monto: Number(fila.monto),
      fecha: fila.fecha,
    })),
    notificaciones: notificaciones.map((fila) => ({
      id: fila.id,
      pedidoNumero: fila.pedidoNumero,
      tipo: fila.tipo,
      estadoEnvio: fila.estadoEnvio,
      fecha: fila.fecha,
    })),
    exportadoEn: new Date().toISOString(),
  };
}

export async function anonimizar(usuarioId: number): Promise<{
  anonimizado: boolean;
  eliminadoEn: string;
}> {
  const hashInutilizable = await hashPassword(
    `anonimizado-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  return conTransaccion(async (conn) => {
    const [filas] = await conn.execute<FilaBase[]>(
      'SELECT id FROM usuario WHERE id = ? LIMIT 1 FOR UPDATE',
      [usuarioId],
    );
    if (filas.length === 0) {
      throw new ErrorSolicitud('DATOS_NO_DISPONIBLES', 'No hay datos para anonimizar');
    }

    const [actualizacion] = await conn.execute<ResultSetHeader>(
      `UPDATE usuario
          SET nombre = 'Usuario anonimizado',
              correo = CONCAT('anonimizado-', id, '@cafeitsh.invalid'),
              password_hash = ?,
              activo = 0,
              eliminado_en = NOW()
        WHERE id = ?`,
      [hashInutilizable, usuarioId],
    );

    const [pedidos] = await conn.execute<ResultSetHeader>(
      'UPDATE pedido SET cliente_nombre = NULL WHERE usuario_id = ?',
      [usuarioId],
    );
    await conn.execute<ResultSetHeader>(
      `UPDATE notificacion n JOIN pedido p ON p.id = n.pedido_id
          SET n.detalle_error = NULL
        WHERE p.usuario_id = ?`,
      [usuarioId],
    );

    const [ahora] = await conn.execute<RowDataPacket[]>('SELECT NOW() AS eliminadoEn');
    await conn.execute<ResultSetHeader>(
      `INSERT INTO auditoria_privacidad (usuario_id, accion, detalles, realizado_por)
       VALUES (?, 'anonimizacion', JSON_OBJECT('pedidosAfectados', ?), NULL)`,
      [usuarioId, pedidos.affectedRows],
    );

    return {
      anonimizado: actualizacion.affectedRows > 0,
      eliminadoEn: String(ahora[0]?.eliminadoEn ?? new Date().toISOString()),
    };
  });
}

export async function actualizarConsentimiento(
  usuarioId: number,
  version: string,
  acepta: boolean,
): Promise<ConsentimientoPublico> {
  if (version !== env.privacidadAvisoVersion) {
    throw new ErrorValidacion('La versión del Aviso de Privacidad no es la vigente');
  }

  return conTransaccion(async (conn) => {
    const [filas] = await conn.execute<FilaBase[]>(
      'SELECT id FROM usuario WHERE id = ? LIMIT 1 FOR UPDATE',
      [usuarioId],
    );
    if (filas.length === 0) {
      throw new ErrorSolicitud('DATOS_NO_DISPONIBLES', 'No hay consentimiento para actualizar');
    }

    let aceptadoEn: string | null = null;
    let revocadoEn: string | null = null;

    if (acepta) {
      await conn.execute<ResultSetHeader>(
        `INSERT INTO consentimiento (usuario_id, tipo, version, aceptado_en)
         VALUES (?, 'aviso_privacidad', ?, NOW())`,
        [usuarioId, version],
      );
      await conn.execute<ResultSetHeader>(
        `UPDATE usuario SET consentimiento_version = ?, consentimiento_en = NOW()
          WHERE id = ?`,
        [version, usuarioId],
      );
      const [consentimientos] = await conn.execute<FilaConsentimiento[]>(
        `SELECT aceptado_en AS aceptadoEn, revocado_en AS revocadoEn
           FROM consentimiento
          WHERE usuario_id = ? AND tipo = 'aviso_privacidad'
          ORDER BY aceptado_en DESC LIMIT 1`,
        [usuarioId],
      );
      aceptadoEn = String(consentimientos[0]?.aceptadoEn ?? new Date().toISOString());
    } else {
      const [revocaciones] = await conn.execute<ResultSetHeader>(
        `UPDATE consentimiento SET revocado_en = NOW()
          WHERE usuario_id = ? AND tipo = 'aviso_privacidad' AND revocado_en IS NULL`,
        [usuarioId],
      );
      await conn.execute<ResultSetHeader>(
        'UPDATE usuario SET consentimiento_version = NULL, consentimiento_en = NULL WHERE id = ?',
        [usuarioId],
      );
      const [ahora] = await conn.execute<RowDataPacket[]>('SELECT NOW() AS revocadoEn');
      revocadoEn = String(ahora[0]?.revocadoEn ?? new Date().toISOString());
      if (revocaciones.affectedRows === 0) {
        aceptadoEn = null;
      }
    }

    await conn.execute<ResultSetHeader>(
      `INSERT INTO auditoria_privacidad (usuario_id, accion, detalles, realizado_por)
       VALUES (?, 'consentimiento', JSON_OBJECT('acepta', ?, 'version', ?), ?)`,
      [usuarioId, acepta, version, usuarioId],
    );

    return {
      tipo: 'aviso_privacidad',
      version,
      aceptadoEn,
      revocadoEn,
    };
  });
}
