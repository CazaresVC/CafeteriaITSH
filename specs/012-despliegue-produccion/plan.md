# Implementation Plan: Despliegue a producción (Sprint 12)

**Branch**: `012-despliegue-produccion` | **Date**: 2026-11-28 | **Spec**: `spec.md`

## Technical Context

- **Backend**: CommonJS, Express 4, TypeScript estricto, `mysql2/promise` + SQL parametrizado, JWT en cookie httpOnly.
- **Frontend**: ESM, React 19, Vite, react-router 7, TanStack Query, Tailwind v4.
- **Hosting**: Un servicio web de Railway que sirve API y SPA. MySQL 8 privado en el mismo proyecto Railway.
- **Versión real de `mysql2`**: `3.24.5` según `backend/package-lock.json`; opciones válidas confirmadas en `backend/node_modules/mysql2/typings/mysql/lib/Connection.d.ts` y `Pool.d.ts`.
- **Migraciones**: Solo `001_crear_esquema.sql`, `002_seed_inicial.sql`, `004_notificaciones.sql`, `006_privacidad.sql`.
- **Seeds**: `database/seeds/desarrollo/003_seed_usuarios.sql` y `005_seed_demo.sql`, desarrollo-only.
- **Restricciones**: Sin dependencias npm nuevas, sin secretos en repo, sin cambios de reglas de negocio, sin despliegue/migración hasta completar compuertas.

## Non-negotiable safety gates

1. **Gate A — Documentos**: `spec.md`, `plan.md`, `research.md`, `quickstart.md`, `tasks.md` y checklist revisados y coherentes.
2. **Gate B — Compilados**: `npm.cmd run build` en backend y frontend; comprobar `backend/dist/server.js` y `backend/dist/db/migrate.js`; revisar `frontend/dist/index.html`. Sin este gate no se migra ni se despliega.
3. **Gate C — Credenciales**: Verificar forma de `DATABASE_URL`, `DATABASE_URL_MIGRACION`, `JWT_SECRET`, `CORS_ORIGIN` y permisos MySQL **sin imprimir secretos**. Confirmar que el usuario de runtime no tiene DDL y que el de migración está limitado a `cafe_itsh_prod.*`.
4. **Gate D — Respaldo**: Confirmar PITR activo en el servicio MySQL de Railway, respaldo fechado y procedimiento de restauración documentado. PITR no es retroactivo: activar antes de la primera migración.
5. **Gate E — Verificación local**: Unitarias, integración aislada, typecheck, lint y build en verde antes de tocar producción.

Cualquier gate fallido detiene el trabajo. No se ejecutan `migrate`, `seed:dev`, integración contra producción ni deploy mientras no estén los cinco gates.

## Plan por fases

### Fase 1 — Documentación y revisión del plan

- Crear la carpeta `specs/012-despliegue-produccion/`.
- Crear `spec.md`, `plan.md`, `research.md`, `quickstart.md`, `tasks.md` y `checklists/requirements.md`.
- Registrar las 6 correcciones solicitadas y las decisiones confirmadas.
- Revisar que no haya contradicciones con specs 001–011.

**Exit**: revisión de Gate A completada; aprobación formal pendiente.

### Fase 2 — Adaptación del backend

- `backend/src/config/env.ts`: añadir variables de pool/timeouts y `DATABASE_URL_MIGRACION` de forma que no rompa tests ni runtime local.
- `backend/src/config/db.ts`: usar opciones reales de `mysql2@3.24.5`: `connectTimeout`, `enableKeepAlive`, `keepAliveInitialDelay`, `connectionLimit`, `maxIdle`, `idleTimeout`, `waitForConnections`, `queueLimit`.
- `backend/src/db/migrate.ts`: exigir usuario de migración en producción; reutilizar `DATABASE_URL`/`DATABASE_URL_TEST` en local/test.
- `backend/src/app.ts`: `trust proxy`, health con MySQL, static de `frontend/dist`, fallback SPA sin capturar `/api`.
- `backend/src/server.ts`: apagado controlado con timeout y cierre de pool.
- `backend/src/services/notificacion.provider.ts`: timeout de `fetch` con `AbortSignal.timeout`.
- `backend/.env.example`: documentar variables nuevas sin valores secretos.

**Exit**: backend typecheck/test/build en verde; Gate B para backend.

### Fase 3 — Separación de pruebas y privacidad en UI

- Crear `backend/scripts/smoke-produccion.mjs`: solo GET a `/api/health`, `/` y un asset; sin DB, login, registro ni escrituras.
- Ajustar `backend/tests/integration/setup.ts` para rechazar `NODE_ENV=production`, DB productiva o ausencia de `DATABASE_URL_TEST`.
- Crear `frontend/src/pages/AvisoPrivacidad.tsx` y ruta pública `/aviso-de-privacidad`.
- Enlazar el checkbox de `frontend/src/pages/Registro.tsx` al Aviso.
- Mantener responsable/correo/domicilio/revisión como `PENDIENTE`.

**Exit**: frontend lint/typecheck/test/build en verde; smoke sin escrituras; datos legales intactos.

### Fase 4 — Imagen Docker y configuración de Railway

- Crear proyecto `cafe-itsh`, servicio web desde GitHub y servicio MySQL.
- Crear DB `cafe_itsh_prod` con `utf8mb4_unicode_ci`.
- Crear usuarios:
  - `cafe_app`: `SELECT, INSERT, UPDATE, DELETE` sobre `cafe_itsh_prod.*`.
  - `cafe_migrate`: `SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES` sobre `cafe_itsh_prod.*`.
- Mantener el `Dockerfile` multi-stage de la raíz como fuente del build; no crear `railway.json` ni `.railway/`.
- Configurar Pre-deploy/Start/Healthcheck en el dashboard:
  - Pre-deploy: `node backend/dist/db/migrate.js`
  - Start: `node backend/dist/server.js` (o el `CMD` de la imagen)
  - Healthcheck: `/api/health`
- Configurar variables: `NODE_ENV=production`, `PORT`, `DATABASE_URL`, `DATABASE_URL_MIGRACION`, `JWT_SECRET`, `CORS_ORIGIN`, `PRIVACIDAD_AVISO_VERSION`, pool/timeouts; notificaciones opcionales.
- Verificar localmente la imagen: build, inspección de artefactos/secretos y arranque con MySQL temporal aislado (`cafe_itsh_test`) sin tocar contenedores existentes.
- Activar PITR en Backups antes de cualquier migración.

**Exit**: Gates C y D aprobados. No ejecutar deploy aún si falta Gate B/E.

### Fase 5 — Migración y verificación controlada

- Verificar una última vez compilados, credenciales y respaldo.
- Ejecutar Pre-deploy con las cuatro migraciones.
- Verificar 15 tablas y checksums con `backend/scripts/verificar-bd.sql`.
- Confirmar 0 seeds de demo y 0 usuarios/pedidos demo.
- Ejecutar smoke read-only contra el dominio.
- Verificar logs sin secretos ni stack traces.

**Exit**: SC-001 a SC-008 con evidencia.

### Fase 6 — QA y cierre

- Ejecutar localmente:
  - Backend: `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run build`, `npm.cmd run test:integration`.
  - Frontend: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build`.
- Confirmar que no hay dependencias nuevas.
- Actualizar `specs/010-quality-assurance/tasks.md`, `Docs/qa/inventario-pruebas.md`, `Docs/operacion/backups.md`, `Docs/ejecutar-migraciones.md`, `Docs/sprints.md`.
- Marcar casillas solo con evidencia real.
- Dejar la publicación final bloqueada por datos legales pendientes.

**Exit**: SC-009 y SC-010; cierre de spec.

## Decisiones

- Un solo servicio web: simplicidad y cookies same-site.
- `node backend/dist/db/migrate.js` en Pre-deploy: evita depender de `tsx` en producción; `backend/tsconfig.build.json:8` incluye `src`, por lo que el migrador compila a `dist/db/migrate.js`.
- Separación de usuarios por permisos y por variable de entorno. Ambos secrets están en el mismo servicio de Railway; aislamiento total exigiría un job/service separado y no está incluido.
- `Dockerfile` multi-stage en la raíz antes que Build Command del dashboard: preferencia confirmada; no se crean `railway.json` ni `.railway/`, y solo se configuran Pre-deploy, Start, Healthcheck y variables.
- Healthcheck consulta MySQL: detecta dependencia crítica sin revelar detalles.
- Pago simulado: sin cambios de dominio.
- Legal data: bloqueador externo; nunca se inventa.

## Estructura de archivos prevista

```
specs/012-despliegue-produccion/spec.md
specs/012-despliegue-produccion/plan.md
specs/012-despliegue-produccion/research.md
specs/012-despliegue-produccion/quickstart.md
specs/012-despliegue-produccion/tasks.md
specs/012-despliegue-produccion/checklists/requirements.md
Dockerfile
.dockerignore
backend/src/config/env.ts
backend/src/config/db.ts
backend/src/db/migrate.ts
backend/src/app.ts
backend/src/server.ts
backend/src/services/notificacion.provider.ts
backend/scripts/smoke-produccion.mjs
backend/tests/integration/setup.ts
backend/.env.example
frontend/src/router.tsx
frontend/src/pages/Registro.tsx
frontend/src/pages/AvisoPrivacidad.tsx
Docs/operacion/backups.md
Docs/ejecutar-migraciones.md
Docs/privacidad/aviso-de-privacidad.md
Docs/qa/inventario-pruebas.md
Docs/sprints.md
specs/010-quality-assurance/tasks.md
```

## Riesgos y mitigaciones

- **Riesgo**: build monorepo no encuentra dependencias. **Mitigación**: stages separados en el `Dockerfile` con `npm ci --prefix` y copia explícita de `dist`.
- **Riesgo**: migrador ejecutado con usuario de runtime. **Mitigación**: `migrate.ts` exige `DATABASE_URL_MIGRACION` en producción.
- **Riesgo**: PITR activado tarde. **Mitigación**: Gate D antes de migrar.
- **Riesgo**: fallback SPA captura API. **Mitigación**: middleware exclusivo para no-`/api` y GET.
- **Riesgo**: smoke o QA contaminan datos. **Mitigación**: smoke read-only y guard de integración.
- **Riesgo**: datos legales incompletos. **Mitigación**: publicación final bloqueada.
