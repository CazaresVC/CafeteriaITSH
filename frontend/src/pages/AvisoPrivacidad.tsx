import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '../components/ui/card';

export function AvisoPrivacidad() {
  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 sm:py-10">
      <Card className="mx-auto w-full max-w-3xl overflow-hidden rounded-xl border-outline-variant bg-surface-container-lowest shadow-sm">
        <div className="h-1.5 w-full bg-primary" />
        <CardHeader className="space-y-2 px-4 pb-5 pt-6 sm:px-8 sm:pt-8">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
            Aviso de Privacidad
          </h1>
          <p className="text-sm leading-6 text-on-surface-variant sm:text-base">
            Cafetería ITSH — Pedidos Anticipados · Versión vigente v1.0
          </p>
        </CardHeader>
        <CardContent className="space-y-8 px-4 pb-6 text-sm leading-7 text-on-surface sm:px-8 sm:pb-8 sm:text-[15px]">
          <section
            aria-label="Responsable y contacto"
            className="rounded-md border border-outline-variant bg-surface-container px-4 py-3 text-on-surface"
            role="note"
          >
            <h2 className="font-heading text-base font-bold text-on-surface">
              Responsable y contacto
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-on-surface-variant marker:text-primary">
              <li>
                <strong className="font-semibold text-on-surface">
                  Responsable del tratamiento:
                </strong>{' '}
                Vianey Cázares
              </li>
              <li>
                <strong className="font-semibold text-on-surface">Correo electrónico:</strong>{' '}
                <a className="text-primary hover:underline" href="mailto:vianey.pruebas@gmail.com">
                  vianey.pruebas@gmail.com
                </a>
              </li>
              <li>
                <strong className="font-semibold text-on-surface">Domicilio:</strong> Calle
                Melchor Ocampo N.° 26, Cerrada del Barrio de San Juan, Puebla.
              </li>
            </ul>
            <p className="mt-2 text-sm text-on-surface-variant">
              Revisión jurídica pendiente de confirmación.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-on-surface">Datos que recabamos</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-on-surface-variant marker:text-primary">
              <li>Registro de cliente: nombre, correo electrónico y contraseña almacenada como hash.</li>
              <li>
                Consentimiento: tipo, versión del Aviso, fecha de aceptación y, en su caso, de
                revocación.
              </li>
              <li>
                Operación: pedidos, detalles de pedido, pagos registrados y avisos de pedido listo.
              </li>
            </ul>
            <p className="text-on-surface-variant">
              No se recaban datos de promociones ni se usa el correo para fines de marketing.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-on-surface">Finalidades</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-on-surface-variant marker:text-primary">
              <li>Crear y autenticar la cuenta del cliente.</li>
              <li>Registrar, preparar, entregar y notificar pedidos anticipados.</li>
              <li>Cumplir obligaciones legales, fiscales y de seguridad del sistema.</li>
              <li>
                Atender ejercicios de derechos de acceso, rectificación, cancelación, oposición y
                portabilidad.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-on-surface">Seguridad y conservación</h2>
            <p className="text-on-surface-variant">
              La información se guarda en MySQL 8 con utf8mb4, contraseñas con bcryptjs (coste 10)
              y sesiones JWT en cookie httpOnly. El acceso a funciones operativas se controla por
              rol. La anonimización se prefiere sobre el borrado físico cuando no existe obligación
              de conservar el dato.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-on-surface">Derechos del titular</h2>
            <p className="text-on-surface-variant">
              Puedes acceder y portar tus datos desde tu cuenta, revocar o volver a otorgar el
              consentimiento y solicitar la anonimización de tu cuenta. Para rectificación,
              cancelación física u oposición, solicitar revisión humana al correo de contacto
              indicado arriba. El borrado físico no está automatizado y se evalúa caso por caso
              contra la política de retención y las obligaciones fiscales.
            </p>
            <p className="text-on-surface-variant">
              Las cuentas creadas antes de la versión v1.0 no tienen consentimiento histórico
              registrado y deben otorgarlo desde el sistema. No se inventa consentimiento para
              fechas anteriores.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-on-surface">Cambios del Aviso</h2>
            <p className="text-on-surface-variant">
              Si cambia la versión, el sistema dejará de aceptar la versión anterior y registrará un
              nuevo consentimiento cuando el titular acepte la versión vigente.
            </p>
          </section>

          <p>
            <Link
              className="rounded-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              to="/registro"
            >
              Volver al registro
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
