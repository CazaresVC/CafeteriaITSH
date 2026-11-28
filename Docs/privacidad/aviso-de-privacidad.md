# Aviso de Privacidad — Cafetería ITSH

**Versión vigente**: `v1.0` (`PRIVACIDAD_AVISO_VERSION`)
**Responsable del tratamiento**: PENDIENTE de confirmación por la patrocinadora.
**Contacto**: PENDIENTE. No publicar hasta que se confirme correo y domicilio.

## Datos que recabamos

- Registro de cliente: nombre, correo electrónico y contraseña almacenada como hash.
- Consentimiento: tipo, versión del Aviso, fecha de aceptación y, en su caso, de revocación.
- Operación: pedidos, detalles de pedido, pagos registrados y avisos de "pedido listo".

No se recaban datos de promociones ni se usa el correo para fines de marketing.

## Finalidades

- Crear y autenticar la cuenta del cliente.
- Registrar, cobrar, preparar, entregar y notificar pedidos anticipados.
- Cumplir obligaciones legales, fiscales y de seguridad del sistema.
- Atender ejercicios de derechos de acceso, rectificación, cancelación, oposición y portabilidad.

## Base de datos y seguridad

La información se guarda en MySQL 8 con `utf8mb4`, contraseñas con `bcryptjs` (coste 10) y sesiones JWT en cookie `httpOnly`. El acceso a funciones operativas se controla por rol. Los errores internos de los canales de notificación no se exponen al cliente.

## Derechos del titular

El titular puede:

- **Acceder y portar** sus datos con `GET /api/privacidad/exportar`.
- **Revocar o volver a otorgar** el consentimiento con `PATCH /api/privacidad/consentimiento`.
- **Anonimizar** su cuenta con `DELETE /api/privacidad/mios`.

Para rectificación, cancelación física u oposición, solicitar revisión humana al contacto pendiente de publicar. El borrado físico no está automatizado: se evalúa caso por caso contra la política de retención y las obligaciones fiscales.

Las cuentas creadas antes de la versión `v1.0` no tienen consentimiento histórico registrado: deben otorgarlo con `PATCH /api/privacidad/consentimiento`. No se inventa consentimiento para fechas anteriores.

## Conservación

Los plazos configurables se describen en `Docs/privacidad/politica-de-retencion.md`. La anonimización se prefiere sobre el borrado físico cuando no existe obligación de conservar el dato.

## Cambios del Aviso

Si cambia la versión, el frontend y el backend dejarán de aceptar `versionAviso` anterior. Se registrará un nuevo consentimiento cuando el titular acepte la versión vigente.

## Pendiente antes de publicación

- Nombre del responsable.
- Correo y domicilio de contacto.
- Revisión jurídica del Aviso.
