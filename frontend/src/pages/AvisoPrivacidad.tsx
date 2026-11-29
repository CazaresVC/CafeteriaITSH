import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '../components/ui/card';

export function AvisoPrivacidad() {
  return (
    <main className="flex min-h-screen justify-center p-4">
      <Card className="w-full max-w-3xl">
        <div className="h-1.5 w-full bg-primary" />
        <CardHeader className="bg-surface-container-low">
          <h1 className="font-heading text-2xl font-bold text-on-surface">Aviso de Privacidad</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Cafetería ITSH — Pedidos Anticipados · Versión vigente v1.0
          </p>
        </CardHeader>
        <CardContent className="space-y-6 text-sm leading-6 text-on-surface">
          <section
            aria-label="Estado del responsable"
            className="rounded-md bg-error-container px-4 py-3 text-on-error-container"
            role="note"
          >
            <strong className="font-semibold">Responsable y contacto: PENDIENTE.</strong> Nombre,
            correo, domicilio y revisión jurídica pendientes de confirmación por la patrocinadora.
            No se publican datos de contacto inventados.
          </section>

          <section>
            <h2 className="mb-2 font-heading text-lg font-bold">Datos que recabamos</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>Registro de cliente: nombre, correo electrónico y contraseña almacenada como hash.</li>
              <li>
                Consentimiento: tipo, versión del Aviso, fecha de aceptación y, en su caso, de
                revocación.
              </li>
              <li>
                Operación: pedidos, detalles de pedido, pagos registrados y avisos de pedido listo.
              </li>
            </ul>
            <p className="mt-2">
              No se recaban datos de promociones ni se usa el correo para fines de marketing.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-heading text-lg font-bold">Finalidades</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>Crear y autenticar la cuenta del cliente.</li>
              <li>Registrar, preparar, entregar y notificar pedidos anticipados.</li>
              <li>Cumplir obligaciones legales, fiscales y de seguridad del sistema.</li>
              <li>
                Atender ejercicios de derechos de acceso, rectificación, cancelación, oposición y
                portabilidad.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-heading text-lg font-bold">Seguridad y conservación</h2>
            <p>
              La información se guarda en MySQL 8 con utf8mb4, contraseñas con bcryptjs (coste 10)
              y sesiones JWT en cookie httpOnly. El acceso a funciones operativas se controla por
              rol. La anonimización se prefiere sobre el borrado físico cuando no existe obligación
              de conservar el dato.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-heading text-lg font-bold">Derechos del titular</h2>
            <p>
              Puedes acceder y portar tus datos desde tu cuenta, revocar o volver a otorgar el
              consentimiento y solicitar la anonimización de tu cuenta. Para rectificación,
              cancelación física u oposición, solicitar revisión humana al contacto pendiente de
              publicar. El borrado físico no está automatizado y se evalúa caso por caso contra la
              política de retención y las obligaciones fiscales.
            </p>
            <p className="mt-2">
              Las cuentas creadas antes de la versión v1.0 no tienen consentimiento histórico
              registrado y deben otorgarlo desde el sistema. No se inventa consentimiento para
              fechas anteriores.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-heading text-lg font-bold">Cambios del Aviso</h2>
            <p>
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
