import { Link } from 'react-router-dom';
import { useMisPedidos } from '../../lib/pedidos';
import { EstadoBadge } from '../../components/EstadoBadge';
import { Badge } from '../../components/ui/badge';
import { EmptyState } from '../../components/ui/empty-state';
import { PageHeader } from '../../components/ui/page-header';
import { IconoEntregas, IconoMenu, IconoReloj } from '../../components/iconos';
import { cn } from '../../lib/utils';

function formatearPrecio(precio: number): string {
  return `$${precio.toFixed(2)}`;
}

function formatearFecha(fecha: string): string {
  const [soloFecha, hora] = fecha.split(' ');
  const [anio, mes, dia] = (soloFecha ?? '').split('-');
  if (!anio || !mes || !dia) {
    return fecha;
  }
  return `${dia}/${mes}/${anio}${hora ? ` · ${hora.slice(0, 5)}` : ''}`;
}

export function MisPedidos() {
  const { data: pedidos, isLoading, isError } = useMisPedidos();
  const activos = (pedidos ?? []).filter((p) => p.estado !== 'Entregado' && p.estado !== 'Cancelado');

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        icono={<IconoEntregas className="h-5 w-5" />}
        titulo="Mis pedidos"
        descripcion="Sigue el estado de tus pedidos. Se actualiza automáticamente."
        acciones={
          !isLoading && activos.length > 0 ? (
            <Badge tono="primary">{activos.length} activo(s)</Badge>
          ) : undefined
        }
      />

      {isLoading && (
        <p className="text-sm text-on-surface-variant" role="status">
          Cargando tus pedidos…
        </p>
      )}

      {isError && (
        <p
          className="rounded-xl border border-error/30 bg-error-container/60 p-4 text-sm text-error shadow-sm"
          role="alert"
        >
          No se pudieron cargar tus pedidos. Inténtalo de nuevo.
        </p>
      )}

      {pedidos && pedidos.length === 0 && (
        <EmptyState
          titulo="Aún no tienes pedidos"
          descripcion="Consulta el menú del día para hacer tu primer pedido anticipado."
        >
          <Link
            to="/menu"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-on-primary shadow-sm hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <IconoMenu className="h-4 w-4" />
            Ver el menú
          </Link>
        </EmptyState>
      )}

      {pedidos && pedidos.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pedidos.map((pedido) => {
            const listo = pedido.estado === 'Listo';
            return (
              <li key={pedido.id}>
                <Link
                  to={`/mis-pedidos/${pedido.id}`}
                  className={cn(
                    'flex h-full flex-col justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:p-6',
                    listo
                      ? 'border-status-ready-border'
                      : 'border-outline-variant hover:border-primary/40',
                  )}
                >
                  <div className="min-w-0">
                    <p className="font-heading text-xl font-extrabold tracking-tight tabular-nums text-on-surface sm:text-2xl">
                      {pedido.numero}
                    </p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                      {pedido.tipo}
                    </p>
                    <p className="mt-1 text-xs tabular-nums text-on-surface-variant">
                      {formatearFecha(pedido.creadoEn)}
                    </p>
                    {pedido.fechaRecoleccion && (
                      <p className="mt-2 flex items-center gap-1 text-xs font-medium tabular-nums text-on-surface-variant">
                        <IconoReloj className="h-3.5 w-3.5 shrink-0" />
                        Recoger: {formatearFecha(pedido.fechaRecoleccion)}
                      </p>
                    )}
                    {listo && (
                      <Badge tono="success" className="mt-2">
                        ¡Listo para recoger!
                      </Badge>
                    )}
                  </div>
                  <div className="flex w-full shrink-0 items-center justify-between gap-3 border-t border-outline-variant/70 pt-3 sm:w-auto sm:justify-end sm:self-end sm:border-0 sm:pt-0">
                    <EstadoBadge estado={pedido.estado} className="shrink-0" />
                    <span className="font-heading text-lg font-extrabold tracking-tight tabular-nums text-on-surface sm:text-xl">
                      {formatearPrecio(pedido.total)}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
