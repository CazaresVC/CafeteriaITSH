import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full min-h-11 rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-base text-on-surface',
          'placeholder:text-on-surface-variant/70',
          'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25',
          'aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/25',
          'disabled:cursor-not-allowed disabled:bg-surface-container disabled:opacity-70',
          className,
        )}
        {...props}
      />
    );
  },
);
