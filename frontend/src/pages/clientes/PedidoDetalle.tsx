import { Link, useParams } from 'react-router-dom';
import { usePedido } from '../../lib/pedidos';
import { EstadoBadge } from '../../components/EstadoBadge';
import { IconoReloj } from '../../components/iconos';

function formatearPrecio(precio: number): string {
  return `$${precio.toFixed(2)}`;
}

function formatearFechaHora(fecha: string): string {
  const [soloFecha, hora] = fecha.split(' ');
  const [anio, mes, dia] = (soloFecha ?? '').split('-');
  if (!anio || !mes || !dia) {
    return fecha;
  }
  return `${dia}/${mes}/${anio}${hora ? ` · ${hora.slice(0, 5)}` : ''}`;
}

export function PedidoDetalle() {
  const { id } = useParams();
  const pedidoId = id ? Number(id) : undefined;
  const { data: pedido, isLoading, isError } = usePedido(pedidoId);

  return (
    <div className="space-y-4 sm:space-y-6">
      <Link
        to="/mis-pedidos"
        className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-on-surface-variant hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        ← Volver a mis pedidos
      </Link>

      {isLoading && (
        <p className="text-sm text-on-surface-variant" role="status">
          Cargando el pedido…
        </p>
      )}

      {isError && (
        <p
          className="rounded-xl border border-error/30 bg-error-container/60 p-4 text-sm text-error shadow-sm"
          role="alert"
        >
          No se pudo cargar el pedido.
        </p>
      )}

      {pedido && (
        <div className="space-y-4 sm:space-y-6">
          <div className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h1 className="font-heading text-[28px] leading-9 font-extrabold tracking-tight tabular-nums text-on-surface">
                {pedido.numero}
              </h1>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                {pedido.tipo}
              </p>
            </div>
            <EstadoBadge estado={pedido.estado} className="shrink-0 self-start sm:self-center" />
          </div>

          {pedido.estado === 'Listo' && (
            <div
              className="rounded-xl border border-status-ready-border bg-status-ready p-4 text-sm font-semibold text-status-ready-text shadow-sm sm:p-6"
              role="status"
            >
              ¡Listo para recoger! Acércate al mostrador con tu folio.
            </div>
          )}

          {pedido.fechaRecoleccion && (
            <p className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-4 text-sm tabular-nums text-on-surface-variant">
              <IconoReloj className="h-4 w-4 shrink-0" />
              Recoger: {formatearFechaHora(pedido.fechaRecoleccion)}
            </p>
          )}

          <ul className="divide-y divide-outline-variant/70 rounded-xl border border-outline-variant bg-white p-4 shadow-sm sm:p-6">
            {pedido.lineas.map((linea) => (
              <li key={linea.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold tabular-nums text-on-surface">
                    {linea.cantidad} × {linea.nombre}
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-on-surface-variant">
                    {formatearPrecio(linea.precioUnitario)} c/u
                  </p>
                </div>
                <span className="font-semibold tabular-nums text-on-surface">
                  {formatearPrecio(linea.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between rounded-xl border border-outline-variant bg-white p-4 shadow-sm sm:p-6">
            <span className="text-sm font-semibold text-on-surface-variant">Total</span>
            <span className="font-heading text-2xl font-extrabold tracking-tight tabular-nums text-primary sm:text-3xl">
              {formatearPrecio(pedido.total)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
