import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';
import { IconoBuscar } from '../iconos';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  etiqueta?: string;
}

export function Buscador({ etiqueta = 'Buscar producto', className, ...props }: Props) {
  return (
    <div className={cn('relative', className)}>
      <IconoBuscar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
      <input
        type="search"
        aria-label={etiqueta}
        placeholder={`${etiqueta}…`}
        className="min-h-11 w-full rounded-md border border-outline-variant bg-surface-container-lowest py-2 pl-9 pr-3 text-base text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
        {...props}
      />
    </div>
  );
}
