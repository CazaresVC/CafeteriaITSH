import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { api, mensajeDeError } from '../lib/api';
import { VERSION_AVISO } from '../lib/privacidad';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

const esquema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(100),
  correo: z.string().trim().email('Correo inválido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  aceptaAviso: z.boolean().refine((valor) => valor === true, {
    message: 'Debes aceptar el Aviso de Privacidad',
  }),
});

type Formulario = z.infer<typeof esquema>;

export function Registro() {
  const navegar = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Formulario>({ resolver: zodResolver(esquema) });

  const enviar = handleSubmit(async (datos) => {
    setError(null);
    try {
      await api.post('/auth/register', { ...datos, versionAviso: VERSION_AVISO });
      navegar('/login', { replace: true });
    } catch (e) {
      setError(mensajeDeError(e));
    }
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 sm:p-6">
      <Card className="w-full max-w-md overflow-hidden rounded-xl border-outline-variant bg-surface-container-lowest shadow-sm">
        <div className="h-1.5 w-full bg-primary" />
        <CardHeader className="space-y-2 px-4 pb-4 pt-6 sm:px-6 sm:pt-8">
          <CardTitle className="text-2xl font-bold tracking-tight text-on-surface sm:text-[1.75rem]">
            Crear cuenta de cliente
          </CardTitle>
          <p className="text-sm leading-6 text-on-surface-variant">Para alumnos y docentes</p>
        </CardHeader>
        <CardContent className="px-4 pb-6 sm:px-6 sm:pb-8">
          <form className="space-y-5" onSubmit={enviar} noValidate>
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                autoComplete="name"
                aria-invalid={errors.nombre ? true : undefined}
                aria-describedby={errors.nombre ? 'nombre-error' : undefined}
                {...register('nombre')}
              />
              {errors.nombre && (
                <p id="nombre-error" className="text-sm text-error" role="alert">
                  {errors.nombre.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="correo">Correo electrónico</Label>
              <Input
                id="correo"
                type="email"
                autoComplete="username"
                aria-invalid={errors.correo ? true : undefined}
                aria-describedby={errors.correo ? 'correo-error' : undefined}
                {...register('correo')}
              />
              {errors.correo && (
                <p id="correo-error" className="text-sm text-error" role="alert">
                  {errors.correo.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? 'password-hint password-error' : 'password-hint'}
                {...register('password')}
              />
              <p id="password-hint" className="text-xs text-on-surface-variant">
                Mínimo 8 caracteres.
              </p>
              {errors.password && (
                <p id="password-error" className="text-sm text-error" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label
                htmlFor="aceptaAviso"
                className="flex items-start gap-3 rounded-md border border-outline-variant bg-surface-container-low px-3 py-3 text-sm leading-6 text-on-surface"
              >
                <Input
                  id="aceptaAviso"
                  type="checkbox"
                  className="mt-1 h-4 w-4 min-h-4"
                  aria-invalid={errors.aceptaAviso ? true : undefined}
                  aria-describedby={errors.aceptaAviso ? 'aviso-error' : undefined}
                  {...register('aceptaAviso')}
                />
                <span>
                  Acepto el{' '}
                  <Link
                    className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                    to="/aviso-de-privacidad"
                    onClick={(evento) => evento.stopPropagation()}
                  >
                    Aviso de Privacidad
                  </Link>{' '}
                  del sistema.
                </span>
              </label>
              {errors.aceptaAviso && (
                <p id="aviso-error" className="text-sm text-error" role="alert">
                  {errors.aceptaAviso.message}
                </p>
              )}
            </div>
            {error && (
              <p
                className="rounded-md border border-error/20 bg-error-container px-3 py-2.5 text-sm text-on-error-container"
                role="alert"
              >
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creando…' : 'Registrarme'}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-on-surface-variant">
            ¿Ya tienes cuenta?{' '}
            <Link
              className="rounded-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              to="/login"
            >
              Inicia sesión
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
