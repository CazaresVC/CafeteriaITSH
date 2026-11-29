import { cn } from '../lib/utils';

const COLOR_ESTADO: Record<string, string> = {
  Pendiente:
    'border-status-pending-border bg-status-pending text-status-pending-text',
  Pagado: 'border-status-paid-border bg-status-paid text-status-paid-text',
  'En preparación':
    'border-status-preparing-border bg-status-preparing text-status-preparing-text',
  Listo: 'border-status-ready-border bg-status-ready text-status-ready-text',
  Entregado:
    'border-status-delivered-border bg-status-delivered text-status-delivered-text',
  Cancelado:
    'border-status-cancelled-border bg-status-cancelled text-status-cancelled-text',
};

interface Props {
  estado: string;
  className?: string;
}

export function EstadoBadge({ estado, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold',
        COLOR_ESTADO[estado] ??
          'border-outline-variant bg-surface-container text-on-surface-variant',
        className,
      )}
    >
      {estado}
    </span>
  );
}
