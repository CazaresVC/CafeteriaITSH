# Tasks: Despliegue a producción (Sprint 12)

**Input**: `specs/012-despliegue-produccion/spec.md`, `plan.md`, `research.md`, `quickstart.md`

**Prerequisites**: Node.js 22, Railway con MySQL privado, dominio HTTPS definido, datos legales pendientes confirmados como bloqueador.

**Tests**: Sin dependencias npm nuevas. Backend usa Vitest; frontend usa Vitest + ESLint; integración solo contra `DATABASE_URL_TEST`.

**Safety**: No ejecutar migraciones, seeds, escrituras de smoke ni deploys sobre producción hasta aprobar Gates A–E de `plan.md`.

## Phase 1: Documentación y revisión del plan

- [x] T001 Crear `specs/012-despliegue-produccion/spec.md` con 6 historias, FR-001..FR-024 y SC-001..SC-010
- [x] T002 Crear `plan.md` con 6 fases, compuertas A–E, riesgos y estructura prevista
- [x] T003 Crear `research.md` con las 6 correcciones y decisiones confirmadas
- [x] T004 Crear `quickstart.md` con verificación local, credenciales seguras, PITR y smoke
- [x] T005 Crear `tasks.md` con tareas independientes por fase
- [x] T006 Crear `checklists/requirements.md` y revisar coherencia con specs 001–011

**Exit**: Gate A aprobado.

## Phase 2: Backend listo para producción

- [x] T007 Añadir en `backend/src/config/env.ts` variables de pool/timeouts y `DATABASE_URL_MIGRACION` sin romper tests ni runtime local
- [x] T008 Ajustar `backend/src/config/db.ts` a opciones reales de `mysql2@3.24.5`; no usar `acquireTimeout`
- [x] T009 Modificar `backend/src/db/migrate.ts` para exigir usuario de migración en producción y conservar fallback local/test
- [x] T010 Añadir en `backend/src/app.ts`: `trust proxy`, health con MySQL, static de `frontend/dist` y fallback SPA sin capturar `/api`
- [x] T011 Añadir timeout y apagado controlado en `backend/src/server.ts`
- [x] T012 Añadir `AbortSignal.timeout` al proveedor externo de notificaciones
- [x] T013 Documentar variables nuevas en `backend/.env.example` sin secretos reales
- [x] T014 Ejecutar `npm.cmd test`, `npm.cmd run typecheck` y `npm.cmd run build` en backend

**Exit**: Gate B para backend; sin errores de tipos ni tests regresivos.

## Phase 3: Separación de pruebas y privacidad en UI

- [x] T015 Crear `backend/scripts/smoke-produccion.mjs` con solo GET a health, raíz y asset
- [x] T016 Proteger `backend/tests/integration/setup.ts` contra `NODE_ENV=production`, DB productiva y ausencia de `DATABASE_URL_TEST`
- [x] T017 Crear `frontend/src/pages/AvisoPrivacidad.tsx` con Aviso vigente `v1.0` y campos legales `PENDIENTE`
- [x] T018 Añadir ruta pública `/aviso-de-privacidad` en `frontend/src/router.tsx`
- [x] T019 Enlazar el checkbox de `frontend/src/pages/Registro.tsx` al Aviso
- [x] T020 Ejecutar `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` y `npm.cmd run build` en frontend
- [x] T021 Verificar que ningún smoke ni test de producción escriba datos ni use credenciales DB

**Exit**: Gate B para frontend; Gate E parcial; datos legales siguen pendientes.

## Phase 4: Configuración de Railway y compuertas previas

- [ ] T022 Crear proyecto `cafe-itsh` y servicio web desde GitHub
- [ ] T023 Crear servicio MySQL privado y base `cafe_itsh_prod` con `utf8mb4_unicode_ci`
- [ ] T024 Crear usuario DML `cafe_app` y usuario DDL/DML `cafe_migrate` limitados a `cafe_itsh_prod.*`
- [ ] T025 Configurar Build, Pre-deploy, Start y Healthcheck en dashboard según `quickstart.md`
- [ ] T026 Configurar variables de entorno sin secretos en el repo
- [ ] T027 Activar PITR en Backups antes de cualquier migración y documentar fecha/hora del respaldo base
- [ ] T028 Verificar forma de credenciales y permisos sin imprimir secretos
- [ ] T029 Ejecutar Gate E local completo: backend `test`, `typecheck`, `build`, `test:integration`; frontend `lint`, `typecheck`, `test`, `build`; sin apuntar a producción

**Exit**: Gates B, C, D y E aprobados. Solo entonces se habilita Phase 5.

## Phase 5: Migración y verificación controlada

- [ ] T030 Revalidar compilados: `backend/dist/server.js`, `backend/dist/db/migrate.js`, `frontend/dist/index.html`
- [ ] T031 Ejecutar deploy con Pre-deploy de migraciones
- [ ] T032 Confirmar que solo se aplicaron `001`, `002`, `004` y `006`
- [ ] T033 Ejecutar `backend/scripts/verificar-bd.sql` y confirmar 15 tablas, checksums y sin huérfanos
- [ ] T034 Confirmar 0 seeds de demo, 0 credenciales demo y 0 pedidos `ITS-DEMO-0001`
- [ ] T035 Ejecutar `node scripts\smoke-produccion.mjs` contra el dominio
- [ ] T036 Revisar logs de Railway: sin secretos, stack traces ni errores de fallback SPA

**Exit**: SC-001 a SC-008 con evidencia.

## Phase 6: QA y cierre documental

- [ ] T037 Repetir verificaciones backend: `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run build`, `npm.cmd run test:integration`
- [ ] T038 Repetir verificaciones frontend: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build`
- [ ] T039 Confirmar 124 unitarias backend, 5 integración y 35 frontend en verde o actualizar inventario con el conteo real
- [ ] T040 Confirmar que no hay dependencias npm nuevas
- [ ] T041 Actualizar `Docs/operacion/backups.md` con PITR, restore y evidencia
- [ ] T042 Actualizar `Docs/ejecutar-migraciones.md` con comandos de producción y usuario de migración
- [ ] T043 Actualizar `Docs/qa/inventario-pruebas.md` con ejecución final y smoke
- [ ] T044 Actualizar tareas ya ejecutadas de `specs/010-quality-assurance/tasks.md`
- [ ] T045 Añadir Sprint 12 a `Docs/sprints.md`
- [ ] T046 Actualizar `specs/012-despliegue-produccion/checklists/requirements.md` con estado real
- [ ] T047 Confirmar que responsable, correo, domicilio y revisión jurídica siguen `PENDIENTE`

**Exit**: SC-009 y SC-010; cierre de spec.

## Dependencies

- T007–T014 dependen de Gate A.
- T015–T021 dependen de backend y frontend compilables localmente.
- T022–T029 dependen de Gate B y de acceso al dashboard de Railway.
- T030–T036 dependen de Gates B, C, D y E.
- T037–T047 dependen de todas las fases anteriores.

## Definition of Done

- [ ] Gates A–E aprobados con evidencia.
- [ ] Sin secretos en repo, docs o logs.
- [ ] Sin migraciones ni seeds ejecutados antes de respaldo/PITR.
- [ ] Sin pruebas que modifiquen datos contra producción.
- [ ] SPA, API y healthcheck funcionando en el mismo dominio.
- [ ] Publicación final bloqueada por datos legales reales.
