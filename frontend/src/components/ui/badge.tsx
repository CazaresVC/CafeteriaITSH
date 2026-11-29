import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type Tono = 'neutral' | 'primary' | 'especial' | 'error' | 'success' | 'info' | 'contador';

const TONOS: Record<Tono, string> = {
  neutral: 'border border-outline-variant bg-surface-container text-on-surface-variant',
  primary: 'border border-status-paid-border bg-status-paid text-status-paid-text',
  especial:
    'border border-status-pending-border bg-status-pending text-status-pending-text',
  error:
    'border border-status-cancelled-border bg-status-cancelled text-status-cancelled-text',
  success:
    'border border-status-ready-border bg-status-ready text-status-ready-text',
  info: 'border border-status-preparing-border bg-status-preparing text-status-preparing-text',
  contador: 'border border-primary bg-primary text-on-primary',
};

interface Props extends HTMLAttributes<HTMLSpanElement> {
  tono?: Tono;
}

export function Badge({ tono = 'neutral', className, ...props }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',
        TONOS[tono],
        className,
      )}
      {...props}
    />
  );
}
