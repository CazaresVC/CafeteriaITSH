# Feature Specification: Despliegue a producción (Sprint 12)

**Feature Branch**: `012-despliegue-produccion`

**Created**: 2026-11-28

**Status**: Draft

**Input**: Auditoría de specs 001–011 y decisión del responsable del proyecto. Alcance: hosteo en Railway de la SPA y la API en un mismo servicio, MySQL privado en Railway, migraciones seguras, respaldos/PITR, verificaciones de producción y cierre documental. **No incluye** pago real, cambios de reglas de negocio ni datos legales definitivos.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Servir SPA y API desde un mismo servicio (Priority: P1)

El sistema se despliega como un único servicio web de Railway: Express sirve la API bajo `/api`, los archivos compilados de Vite y el fallback de rutas de React Router. El frontend conserva `baseURL: '/api'`, sin URLs absolutas ni CORS público.

**Why this priority**: Evita dos dominios, sesiones cross-site y configuración duplicada; mantiene intacto el contrato de la API.

**Independent Test**: Tras el deploy, `/api/health` responde 200, `/` devuelve el HTML de la SPA y una ruta profunda como `/mis-pedidos` recarga correctamente sin 404 de servidor.

**Acceptance Scenarios**:

1. **Given** el build compilado, **When** se inicia `backend/dist/server.js`, **Then** Express sirve `frontend/dist` y las rutas `/api/*` siguen siendo manejadas por los routers existentes.
2. **Given** una ruta no-API inexistente, **When** se solicita por GET, **Then** se devuelve `index.html` para React Router.
3. **Given** una ruta `/api/...` inexistente, **When** se solicita, **Then** se mantiene el 404 uniforme con `{ error: { codigo, mensaje } }`.
4. **Given** `NODE_ENV=production`, **When** se emite la cookie `token`, **Then** es `httpOnly`, `sameSite=lax` y `secure`.

---

### User Story 2 — Base de datos de producción con usuarios separados (Priority: P1)

La base `cafe_itsh_prod` usa MySQL 8 en el mismo proyecto de Railway, con conexión privada. El usuario de ejecución solo tiene permisos DML; el usuario de migración se usa únicamente en Pre-deploy.

**Why this priority**: Reduce el impacto de una compromisión del servicio web y evita que la API pueda alterar el esquema.

**Independent Test**: Revisar los GRANTs y confirmar que el runtime usa `DATABASE_URL` y el migrador usa `DATABASE_URL_MIGRACION`.

**Acceptance Scenarios**:

1. **Given** `cafe_itsh_prod` creada con `utf8mb4_unicode_ci`, **When** inicia la API, **Then** conecta con el usuario DML y responde health.
2. **Given** el Pre-deploy, **When** ejecuta migraciones, **Then** usa el usuario con permisos DDL sobre `cafe_itsh_prod.*`.
3. **Given** el servicio web, **When** no hay Pre-deploy en curso, **Then** no ejecuta DDL ni seeds.
4. **Given** `backend/.env.example`, **When** se documentan variables, **Then** no aparece ningún secreto real ni contraseña de prueba.

---

### User Story 3 — Migraciones precedidas por respaldo y PITR (Priority: P1)

Antes de la primera migración en producción se activan backups/PITR de Railway y se verifica un respaldo utilizable. Solo entonces se ejecutan las cuatro migraciones definitivas.

**Why this priority**: La ventaja de Railway PITR no es retroactiva; activarlo después de migrar deja sin cobertura el cambio inicial.

**Independent Test**: El log de deploy muestra Pre-deploy completado, las cuatro migraciones registradas en `migracion_aplicada` y el panel de Backups muestra PITR activo.

**Acceptance Scenarios**:

1. **Given** PITR desactivado, **When** se intenta desplegar, **Then** el despliegue se detiene en la compuerta de verificación.
2. **Given** PITR activo y respaldo verificado, **When** corre Pre-deploy, **Then** se aplican `001`, `002`, `004` y `006` en orden.
3. **Given** migraciones ya aplicadas, **When** se redeploya, **Then** el migrador las omite por checksum/idempotencia.
4. **Given** `database/seeds/desarrollo/003_seed_usuarios.sql` y `005_seed_demo.sql`, **When** se despliega, **Then** no se ejecuta ninguno.

---

### User Story 4 — Aviso de Privacidad navegable sin inventar datos legales (Priority: P2)

El registro permite abrir el Aviso de Privacidad desde una página React pública, pero el responsable, correo, domicilio y revisión jurídica permanecen pendientes hasta que la patrocinadora entregue información real.

**Why this priority**: El enlace debe existir antes de publicar, pero los datos legales no pueden inventarse.

**Independent Test**: La ruta `/aviso-de-privacidad` carga sin autenticación; el checkbox de registro enlaza a ella; los campos legales siguen marcados como pendientes.

**Acceptance Scenarios**:

1. **Given** un visitante, **When** abre `/aviso-de-privacidad`, **Then** ve el Aviso vigente `v1.0` sin iniciar sesión.
2. **Given** el formulario de registro, **When** marca "Acepto el Aviso de Privacidad", **Then** puede abrir el enlace al Aviso.
3. **Given** datos del responsable no recibidos, **When** se revisa la documentación, **Then** siguen apareciendo como `PENDIENTE` y la publicación final queda bloqueada.
4. **Given** un registro, **When** se envía sin aceptar el Aviso, **Then** se mantiene el rechazo actual y no se crea cuenta.

---

### User Story 5 — Verificación de producción sin modificar datos (Priority: P1)

Los smoke tests de producción son de solo lectura. Las suites que crean usuarios, pedidos o menús quedan limitadas a `cafe_itsh_test`.

**Why this priority**: Evita que una verificación rutinaria contamine datos reales.

**Independent Test**: El script de producción solo consulta `/api/health`, `/` y assets; la suite de integración rechaza ejecutarse si apunta a una base de producción.

**Acceptance Scenarios**:

1. **Given** el smoke de producción, **When** se ejecuta contra el dominio de Railway, **Then** no envía POST/PATCH/DELETE ni usa credenciales DB.
2. **Given** `NODE_ENV=production`, **When** se intenta ejecutar integración, **Then** el setup falla antes de cualquier INSERT/DELETE.
3. **Given** `DATABASE_URL_TEST` ausente o apuntando a `cafe_itsh_prod`, **When** corren integraciones, **Then** se detienen.
4. **Given** `/api/health`, **When** la BD no responde, **Then** devuelve error de salud sin exponer detalles internos.

---

### User Story 6 — Cierre documental y evidencia (Priority: P2)

La spec 012 deja evidencia de build, credenciales verificadas sin secretos, respaldo/PITR, migraciones aplicadas, smoke y resultados de QA. Actualiza además la documentación que quedó desalineada en la spec 010.

**Why this priority**: Permite repetir el despliegue y auditarlo sin depender de memoria informal.

**Independent Test**: Todas las referencias documentales coinciden con los comandos, variables y resultados reales; `tasks.md` solo marca verificaciones ejecutadas.

**Acceptance Scenarios**:

1. **Given** un despliegue completado, **When** se revisa `Docs/sprints.md`, **Then** el Sprint 12 aparece con criterios y evidencia.
2. **Given** `specs/010-quality-assurance/tasks.md`, **When** se cierra la spec 012, **Then** sus tareas ya ejecutadas quedan marcadas con evidencia real.
3. **Given** `backend/.env.example`, **When** se consulta, **Then** documenta todas las variables nuevas sin valores secretos.
4. **Given** el checklist de requisitos, **When** se cierra, **Then** cada casilla refleja una verificación real.

---

## Requirements *(mandatory)*

- **Funcionales**
  - FR-001: Un único servicio de Railway sirve API, SPA y fallback de rutas.
  - FR-002: `/api/health` verifica HTTP y disponibilidad de MySQL sin exponer detalles.
  - FR-003: La API usa `DATABASE_URL`; el Pre-deploy usa `DATABASE_URL_MIGRACION`.
  - FR-004: Los usuarios MySQL están separados por permisos DML/DDL.
  - FR-005: Solo se aplican las migraciones `001`, `002`, `004` y `006`.
  - FR-006: Los seeds de desarrollo jamás se ejecutan en producción.
  - FR-007: Backups/PITR se activan antes de la primera migración.
  - FR-008: El Aviso de Privacidad es navegable desde el registro.
  - FR-009: Los datos legales pendientes no se inventan y bloquean la publicación final.
  - FR-010: El smoke de producción no modifica datos.
- **No funcionales**
  - FR-011: `mysql2@3.24.5` solo usa opciones soportadas por esa versión; prohibido `acquireTimeout`.
  - FR-012: Cookies de producción `httpOnly`, `sameSite=lax`, `secure`.
  - FR-013: `trust proxy` activo para cabeceras detrás del proxy de Railway.
  - FR-014: Timeouts de conexión/pool y de notificaciones externas.
  - FR-015: Sin dependencias npm nuevas.
  - FR-016: Sin secretos, URLs privadas ni PII en logs o documentación.
  - FR-017: Configuración declarada en el dashboard de Railway; no se crea `railway.json` ni `.railway/`.
  - FR-018: Pago permanece simulado; no se integra pasarela real.
- **Verificación**
  - FR-019: Gate de documentos revisados antes de cualquier cambio de runtime.
  - FR-020: Gate de archivos compilados verificados antes de migrar o desplegar.
  - FR-021: Gate de credenciales verificadas por forma/permisos, sin imprimir secretos.
  - FR-022: Gate de respaldo/PITR verificado antes de migrar.
  - FR-023: Backend y frontend pasan test, typecheck, lint donde aplica y build.
  - FR-024: Integración pasa solo contra MySQL aislado de pruebas.

## Scope boundaries

- Fuera: pago real con tarjeta, push/SMS externos, app móvil, promociones, cambio de reglas de negocio, borrado físico automático y datos legales definitivos.

## Clarifications

- Q: ¿Cuántas fases de ejecución? → A: Seis, conservadas.
- Q: ¿Cuántas migraciones? → A: Cuatro (`001`, `002`, `004`, `006`).
- Q: ¿Pago? → A: Simulado.
- Q: ¿Dónde se configura Railway? → A: Dashboard, no Config as Code.
- Q: ¿Cómo se muestra el Aviso? → A: Página React pública enlazada desde registro.
- Q: ¿Qué pasa con responsable/contacto? → A: Bloqueador externo; se mantiene `PENDIENTE`.

## Success Criteria *(measurable)*

- **SC-001**: `/api/health` responde 200 con MySQL disponible y error controlado sin BD.
- **SC-002**: `/`, `/login`, `/registro`, `/aviso-de-privacidad` y una ruta profunda cargan desde el mismo dominio tras recarga.
- **SC-003**: `/api/*` inexistente conserva 404 uniforme; el fallback SPA no captura API.
- **SC-004**: Las cuatro migraciones quedan registradas; 0 seeds de demo en producción; 15 tablas presentes.
- **SC-005**: `migracion_aplicada` no cambia en redeploys idempotentes.
- **SC-006**: PITR/backup verificado antes de la primera migración, con evidencia fechada.
- **SC-007**: 0 escrituras de smoke en producción y 0 ejecuciones de integración contra producción.
- **SC-008**: 0 secretos reales en repo, docs o logs.
- **SC-009**: Todas las verificaciones locales en verde: 141 unitarias backend, 5 integración, 38 frontend, typecheck/lint/build.
- **SC-010**: Los datos legales siguen marcados como pendientes hasta confirmación real.
