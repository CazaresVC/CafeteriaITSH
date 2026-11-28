# Registro de tratamientos — Cafetería ITSH

**Versión**: 1.0 (Sprint 11)
**Responsable**: PENDIENTE de confirmación.

| Tratamiento | Datos | Titulares | Finalidad | Conservación |
|---|---|---|---|---|
| Registro y autenticación | nombre, correo, hash de contraseña | clientes y operativos | crear cuenta e iniciar sesión | mientras la cuenta esté activa; anonimizar tras inactividad configurada |
| Consentimiento del Aviso | tipo, versión, fecha de aceptación y revocación | clientes | acreditar consentimiento | mientras exista la cuenta y el plazo de revisión |
| Pedidos anticipados | número, estado, total, fecha, nombre de cliente | clientes | tomar, cobrar, preparar y entregar pedidos | `RETENCION_PEDIDOS_MESES` (12 por defecto), con anonimización previa |
| Pagos | método, monto, referencia, fecha, registrador | clientes | comprobante y conciliación | `RETENCION_PAGOS_ANIOS` (5 por defecto), sujeto a revisión fiscal |
| Notificaciones | pedido, tipo, canal, estado de envío, fecha | clientes | avisar que el pedido está listo | `RETENCION_NOTIFICACIONES_MESES` (6 por defecto) |
| Auditoría de privacidad | acción, detalles, usuario que la realizó, fecha | titulares y operativos | trazabilidad de exportación, anonimización y retención | según política de retención de auditoría, pendiente de confirmación |

## Medidas de seguridad

- Contraseñas con `bcryptjs` coste 10; nunca se almacenan en texto plano.
- JWT HS256 en cookie `httpOnly`, `sameSite` y expiración configurables.
- Consultas parametrizadas con `mysql2/promise`; sin ORM.
- Roles `administrador`, `cajero`, `cocinero` y `usuario` con rutas protegidas.
- Pedidos ajenos responden 404 en detalle, para no revelar existencia.
- `detalleError` de notificaciones no se expone en la API al cliente.
- Migraciones con checksum; cambio detectado se reporta antes de continuar.

## Transferencias

No se comparten datos con proveedores externos de pago: la pasarela es simulada en desarrollo. Los canales de notificación son configurables y el contenido enviado se limita al aviso operativo. No hay transferencias internacionales declaradas hasta confirmar infraestructura de hosting (spec 012).

## Pendiente

- Responsable y contacto para derechos.
- Definición formal del plazo de auditoría.
- Revisión jurídica de transferencias y base legal.
