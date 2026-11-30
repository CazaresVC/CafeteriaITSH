import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Platillo, PlatilloInput } from '../../lib/menu';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { IconoAgregar, IconoCheck } from '../iconos';

const esquema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(100, 'Máximo 100 caracteres'),
  categoria: z.string().trim().max(50, 'Máximo 50 caracteres').optional(),
  descripcion: z.string().trim().max(1000, 'Máximo 1000 caracteres').optional(),
});

type Formulario = z.infer<typeof esquema>;

interface Props {
  inicial?: Platillo | null;
  enviando?: boolean;
  onSubmit: (datos: PlatilloInput) => void;
  onCancelar?: () => void;
}

export function PlatilloForm({ inicial = null, enviando = false, onSubmit, onCancelar }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Formulario>({
    resolver: zodResolver(esquema),
    defaultValues: { nombre: '', categoria: '', descripcion: '' },
  });

  useEffect(() => {
    reset({
      nombre: inicial?.nombre ?? '',
      categoria: inicial?.categoria ?? '',
      descripcion: inicial?.descripcion ?? '',
    });
  }, [inicial, reset]);

  const enviar = handleSubmit((datos) => {
    onSubmit({
      nombre: datos.nombre,
      categoria: datos.categoria ? datos.categoria : undefined,
      descripcion: datos.descripcion ? datos.descripcion : undefined,
    });
  });

  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={enviar} noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="platillo-nombre">Nombre</Label>
        <Input
          id="platillo-nombre"
          aria-invalid={errors.nombre ? true : undefined}
          aria-describedby={errors.nombre ? 'platillo-nombre-error' : undefined}
          {...register('nombre')}
        />
        {errors.nombre && (
          <p id="platillo-nombre-error" className="text-sm text-error" role="alert">
            {errors.nombre.message}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="platillo-categoria">Categoría</Label>
        <Input
          id="platillo-categoria"
          aria-invalid={errors.categoria ? true : undefined}
          aria-describedby={errors.categoria ? 'platillo-categoria-error' : undefined}
          {...register('categoria')}
        />
        {errors.categoria && (
          <p id="platillo-categoria-error" className="text-sm text-error" role="alert">
            {errors.categoria.message}
          </p>
        )}
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="platillo-descripcion">Descripción</Label>
        <Input
          id="platillo-descripcion"
          aria-invalid={errors.descripcion ? true : undefined}
          aria-describedby={errors.descripcion ? 'platillo-descripcion-error' : undefined}
          {...register('descripcion')}
        />
        {errors.descripcion && (
          <p id="platillo-descripcion-error" className="text-sm text-error" role="alert">
            {errors.descripcion.message}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row">
        <Button type="submit" disabled={enviando}>
          {inicial ? <IconoCheck className="h-4 w-4" /> : <IconoAgregar className="h-4 w-4" />}
          {inicial ? 'Guardar cambios' : 'Crear platillo'}
        </Button>
        {onCancelar && (
          <Button type="button" variante="secondary" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
