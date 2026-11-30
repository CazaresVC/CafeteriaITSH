import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface Props {
  titulo: string;
  descripcion?: string;
  icono?: ReactNode;
  acciones?: ReactNode;
  className?: string;
}

export function PageHeader({ titulo, descripcion, icono, acciones, className }: Props) {
  return (
    <div className={cn('mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', className)}>
      <div className="flex items-start gap-3">
        {icono && (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary">
            {icono}
          </span>
        )}
        <div className="min-w-0">
          <h1 className="font-heading text-2xl leading-8 font-bold tracking-tight text-on-surface sm:text-3xl sm:leading-9">
            {titulo}
          </h1>
          {descripcion && (
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-on-surface-variant">
              {descripcion}
            </p>
          )}
        </div>
      </div>
      {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
    </div>
  );
}
