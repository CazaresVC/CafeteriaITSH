# Feature Specification: Base de datos y privacidad (Sprint 11)

**Feature Branch**: `011-base-datos-privacidad`

**Created**: 2026-11-28

**Status**: Draft

**Input**: Decisión del responsable del proyecto tras la auditoría de BD y privacidad. Alcance: base de datos de desarrollo/pruebas, protección de datos personales y cumplimiento de LFPDPPP + GDPR. **Hosting queda fuera** y se tratará en `012-*` (spec 012).

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Registrar consentimiento del Aviso de Privacidad (Priority: P1)

Una persona que se registra debe aceptar el Aviso de Privacidad; el sistema guarda la versión y la fecha aceptadas. No se solicita ninguna autorización de promociones ni marketing.

**Why this priority**: Es la base del tratamiento legítimo de datos personales bajo LFPDPPP y GDPR.

**Independent Test**: Un registro sin `aceptaAviso` es rechazado (400); un registro con `aceptaAviso: true` y la versión vigente crea la cuenta y una fila en `consentimiento`.

**Acceptance Scenarios**:

1. **Given** un visitante sin cuenta, **When** registra con consentimiento vigente, **Then** se crea la cuenta y queda registrada la versión y fecha del Aviso.
2. **Given** un registro sin aceptar el Aviso, **When** envía el formulario, **Then** la API responde 400 y no crea datos.
3. **Given** un registro con versión de Aviso distinta a la vigente, **When** envía el formulario, **Then** la API responde 400.
4. **Given** un usuario autenticado, **When** retira su consentimiento, **Then** se registra `revocado_en` y deja de considerarse vigente; no se habilita ningún canal promocional.

---

### User Story 2 — Ejercer derechos de acceso y anonimización (Priority: P1)

El titular puede exportar sus datos y pedir la anonimización de su cuenta, conservando el historial fiscal y operativo.

**Independent Test**: Tras anonimizar, el nombre y correo dejan de identificar a la persona; pedidos, pagos e historial siguen consultables.

**Acceptance Scenarios**:

1. **Given** un usuario autenticado, **When** solicita exportación, **Then** recibe sus datos en JSON con nombres de campos camelCase.
2. **Given** un usuario autenticado, **When** solicita anonimización, **Then** su cuenta queda inactiva, con `eliminado_en`, correo no reversible y contraseña inutilizable.
3. **Given** un usuario intenta acceder a datos de otro titular, **When** usa los endpoints, **Then** solo obtiene los suyos (sin exponer existencia ajena).

---

### User Story 3 — Retención con revisión humana (Priority: P2)

Los plazos de retención son configurables y **nunca** eliminan información automáticamente: primero se genera un informe y una persona revisora autoriza la acción.

**Independent Test**: El script sin `--confirm` solo imprime candidatos; con `--confirm` y `--revisor` aplica cambios y registra auditoría.

**Acceptance Scenarios**:

1. **Given** el script de retención, **When** se ejecuta sin `--confirm`, **Then** no escribe en la BD.
2. **Given** plazos configurados (pedidos 12 meses, pagos 5 años, notificaciones 6 meses, cuentas inactivas 24 meses), **When** se genera el informe, **Then** muestra cuántos registros son candidatos por categoría.
3. **Given** una revisión aprobada, **When** se ejecuta con `--confirm` y `--revisor`, **Then** se anonimiza/elimina y se escribe en `auditoria_privacidad`.

---

### User Story 4 — Aislamiento de entornos y limpieza de datos de prueba (Priority: P2)

Las pruebas se ejecutan en `cafe_itsh_test`, nunca en la BD de desarrollo con datos reales; los datos de prueba identificados se anonimizan tras respaldo.

**Independent Test**: `npm.cmd run test:integration` contra `DATABASE_URL_TEST` deja `cafe_itsh` intacta y elimina solo correos `qa-*@cafeitsh.test`.

**Acceptance Scenarios**:

1. **Given** `DATABASE_URL_TEST`, **When** corren integraciones, **Then** las migraciones y datos temporales afectan solo `cafe_itsh_test`.
2. **Given** respaldo previo, **When** se aplica el script de limpieza en desarrollo, **Then** los 3 correos residuales quedan anonimizados y `ITS-DEMO-0001` se elimina.

---

## Requirements *(mandatory)*

- **Funcionales**
  - Consentimiento obligatorio del Aviso al registrar; sin promociones ni autorizaciones opcionales en esta spec.
  - Exportación y anonimización de datos propios.
  - Retención con revisión humana y auditoría.
  - Migración idempotente `006_privacidad.sql`; seeds de demo fuera de `migrations/`.
- **No funcionales**
  - Respuestas API siempre camelCase; errores con `{ error: { codigo, mensaje } }`.
  - Sin dependencias npm nuevas (Constitución §8).
  - Sin stack traces ni PII en logs/respuestas (`detalleError` no se expone).
  - Cifrado/SSL de BD se documenta para producción (spec 012), no se implementa ahora.
  - Responsable del tratamiento **configurable y pendiente**: no se inventan nombres ni correos.

## Scope boundaries

- Fuera: hosting, dominio/HTTPS, pago real con tarjetas, push/SMS, app móvil, programas de promociones.

## Clarifications

- Q: ¿Qué normativa aplica? → A: LFPDPPP (México) y GDPR (UE).
- Q: ¿Borrado o anonimización? → A: Anonimización preferida; borrado físico solo tras revisión.
- Q: ¿Responsable del tratamiento? → A: Variables de entorno vacías, pendientes de confirmación.
- Q: ¿Promociones? → A: No se incluyen; solo Aviso de Privacidad.

## Success Criteria *(measurable)*

- **SC-001**: 100 % de cuentas nuevas tienen al menos un consentimiento vigente del Aviso.
- **SC-002**: 0 respuestas de API exponen `detalleError` ni correos de terceros.
- **SC-003**: `npm.cmd test`, `typecheck`, `build`, `lint` y `test:integration` en verde.
- **SC-004**: 0 huérfanos, 0 duplicados y 0 pagos huérfanos en `verificar-bd.sql`.
- **SC-005**: 0 datos de prueba residuales tras la limpieza autorizada.
