import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface Props {
  valor: ReactNode;
  etiqueta: string;
  icono?: ReactNode;
  className?: string;
}

export function StatCard({ valor, etiqueta, icono, className }: Props) {
  return (
    <div
      className={cn(
        'flex items-center gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm sm:p-6',
        className,
      )}
    >
          {icono && (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary">
          {icono}
        </span>
      )}
      <div className="min-w-0">
        <p className="font-heading text-3xl font-extrabold leading-9 tracking-tight text-primary tabular-nums">
          {valor}
        </p>
        <p className="truncate text-sm font-medium text-on-surface-variant">{etiqueta}</p>
      </div>
    </div>
  );
}
