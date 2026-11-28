# Data Model: Base de datos y privacidad

## Cambios en `usuario`

| Columna | Tipo | Null | Descripción |
|---|---|---|---|
| `eliminado_en` | DATETIME | sí | Fecha de anonimización; `NULL` = cuenta activa/no anonimizada |
| `consentimiento_version` | VARCHAR(20) | sí | Versión vigente del Aviso aceptado |
| `consentimiento_en` | DATETIME | sí | Fecha del último consentimiento vigente |

## Tabla `consentimiento`

| Columna | Tipo | Descripción |
|---|---|---|
| `id` | INT AUTO_INCREMENT | PK |
| `usuario_id` | INT | FK a `usuario(id)` ON DELETE CASCADE |
| `tipo` | VARCHAR(40) | Solo `aviso_privacidad` en esta spec |
| `version` | VARCHAR(20) | Versión aceptada |
| `aceptado_en` | DATETIME | Fecha de aceptación |
| `revocado_en` | DATETIME | Fecha de revocación; `NULL` = vigente |

Índice: `(usuario_id, tipo, aceptado_en)`.

## Tabla `auditoria_privacidad`

| Columna | Tipo | Descripción |
|---|---|---|
| `id` | INT AUTO_INCREMENT | PK |
| `usuario_id` | INT NULL | Usuario afectado, si aplica |
| `accion` | VARCHAR(40) | `exportacion`, `anonimizacion`, `consentimiento`, `retencion_revision` |
| `detalles` | JSON NULL | Solo contadores/metadatos, nunca PII |
| `realizado_por` | INT NULL | Usuario que ejecuta (o `NULL` si es el titular) |
| `realizado_en` | DATETIME | Fecha |

## Tabla `transicion_rol`

PK `(rol_id, estado_id)` con FKs a `rol` y `estado_pedido`. Documenta la matriz rol↔estado; no sustituye a `transicion_estado`.

## Restricciones

- `platillo.nombre` pasa a ser único (`uq_platillo_nombre`). Verificado: 0 duplicados.
- `pago.pedido_id` ya es único; se mantiene.
- `notificacion.detalle_error` sigue en BD pero no se expone en API.

## Reglas de anonimización

- `nombre = 'Usuario anonimizado'`.
- `correo = 'anonimizado-<id>@cafeitsh.invalid'` (no reversible al correo original).
- `password_hash` se reemplaza por un valor que no coincide con bcrypt.
- `activo = 0`, `eliminado_en = NOW()`.
- `pedido.cliente_nombre = NULL` para pedidos del usuario.
- `notificacion.detalle_error = NULL` en sus pedidos.
- Se conservan pedidos, pagos, historial y catálogos.
