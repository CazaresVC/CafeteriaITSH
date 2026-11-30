import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import type { Usuario } from '../../lib/roles';
import { useMenu, usePlatillos } from '../../lib/menu';
import { Badge } from '../../components/ui/badge';
import { PageHeader } from '../../components/ui/page-header';
import {
  IconoMenu,
  IconoPlatillos,
  IconoUsuarios,
} from '../../components/iconos';

function fechaLarga(): string {
  return new Date().toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

const TARJETA =
  'group rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-surface-container-low/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:p-6';

export function Inicio() {
  const { data: usuarios } = useQuery({
    queryKey: ['usuarios'],
    queryFn: async () => (await api.get<Usuario[]>('/usuarios')).data,
  });
  const { data: platillos } = usePlatillos();
  const { data: menu } = useMenu();

  const usuariosActivos = (usuarios ?? []).filter((usuario) => usuario.activo).length;
  const publicados = menu?.length ?? 0;
  const especiales = (menu ?? []).filter((item) => item.especial).length;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Panel de administración"
        descripcion={`${fechaLarga()} · Resumen rápido de usuarios, catálogo y menú del día.`}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Link to="/admin/usuarios" className={TARJETA}>
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary">
              <IconoUsuarios className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-3xl font-extrabold leading-9 tracking-tight text-primary tabular-nums">
                {usuariosActivos}
              </p>
              <h2 className="mt-1 font-heading text-base font-bold text-on-surface">Usuarios</h2>
              <p className="text-sm text-on-surface-variant">
                activo{usuariosActivos === 1 ? '' : 's'}
              </p>
            </div>
          </div>
        </Link>

        <Link to="/admin/platillos" className={TARJETA}>
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container">
              <IconoPlatillos className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-3xl font-extrabold leading-9 tracking-tight text-primary tabular-nums">
                {platillos?.length ?? 0}
              </p>
              <h2 className="mt-1 font-heading text-base font-bold text-on-surface">Platillos</h2>
              <p className="text-sm text-on-surface-variant">en catálogo</p>
            </div>
          </div>
        </Link>

        <Link to="/admin/menu" className={TARJETA}>
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tertiary-container text-on-tertiary-container">
              <IconoMenu className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-3xl font-extrabold leading-9 tracking-tight text-primary tabular-nums">
                {publicados}
              </p>
              <h2 className="mt-1 font-heading text-base font-bold text-on-surface">Menú del día</h2>
              <p className="text-sm text-on-surface-variant">
                publicado{publicados === 1 ? '' : 's'} hoy
                {especiales > 0 ? ` · ${especiales} especial(es)` : ''}
              </p>
            </div>
          </div>
        </Link>
      </section>

      <section className="rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant px-4 py-4 sm:px-6">
          <h2 className="font-heading text-lg font-bold text-on-surface">Resumen del menú de hoy</h2>
          <Link
            to="/admin/menu"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
          >
            Administrar menú →
          </Link>
        </div>

        {!menu || menu.length === 0 ? (
          <p className="px-4 py-5 text-sm text-on-surface-variant sm:px-6">
            Aún no hay platillos publicados para hoy.
          </p>
        ) : (
          <ul className="divide-y divide-outline-variant/70">
            {menu.slice(0, 6).map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={
                      item.disponible
                        ? 'font-medium text-on-surface'
                        : 'text-on-surface-variant line-through'
                    }
                  >
                    {item.nombre}
                  </span>
                  {item.especial && <Badge tono="especial">Especial</Badge>}
                  {!item.disponible && <Badge tono="error">No disponible</Badge>}
                </div>
                <span className="font-heading text-sm font-bold text-primary tabular-nums">
                  ${item.precio.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
