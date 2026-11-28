# Tasks: Base de datos y privacidad (Sprint 11)

**Goal**: BD de pruebas aislada, consentimiento del Aviso, derechos de exportación/anonimización, retención revisada y datos de prueba limpios.

**Independent Test**: `npm.cmd run test:integration` contra `cafe_itsh_test` y respaldo verificable de `cafe_itsh`.

## Fase 0 — Preparación

- [x] T001 Verificar `cafe_itsh_test` y `DATABASE_URL_TEST` (HECHO antes de escribir esta spec)
- [x] T002 Respaldar `cafe_itsh` con `mysqldump` y verificar 12 tablas

## Fase 1 — Esquema y entornos

- [x] T003 [P] Crear `database/migrations/006_privacidad.sql` idempotente
- [x] T004 [P] Mover seeds `003`/`005` a `database/seeds/desarrollo/`
- [x] T005 Modificar `migrate.ts`: checksum, sin seeds y aviso de checksum distinto
- [x] T006 Crear `seed:dev` con guard `NODE_ENV !== 'production'`
- [x] T007 [P] Ajustar `tests/integration/setup.ts`: dotenv, menú del día y limpieza completa
- [x] T008 [P] Ejecutar migración `006` en `cafe_itsh` y en `cafe_itsh_test`

## Fase 2 — Consentimiento

- [x] T009 [P] `env.ts`/`.env.example`: versión del Aviso y responsable pendiente
- [x] T010 [P] `schemas.ts`: `aceptaAviso` literal `true` y `versionAviso` vigente
- [x] T011 `auth.service.ts`: registrar usuario + consentimiento en transacción
- [x] T012 `auth.controller.ts`: pasar la versión al servicio
- [x] T013 [P] `Registro.tsx`: checkbox obligatorio del Aviso, sin promociones
- [x] T014 Actualizar `auth.test.ts` y `flujo.integration.test.ts` con consentimiento

## Fase 3 — Privacidad API

- [x] T015 [P] `privacidad.service.ts`: exportar, anonimizar, revocar consentimiento
- [x] T016 [P] `privacidad.controller.ts` + `privacidad.routes.ts` + registrar en `app.ts`
- [x] T017 [P] `privacidad.test.ts` con permisos, exportación y anonimización
- [x] T018 Contrato `specs/011/contracts/openapi.yaml` y actualizar `specs/002` (register)

## Fase 4 — Endurecimiento

- [x] T019 [P] `pagar`: validaciones y transición dentro de transacción con `FOR UPDATE`
- [x] T020 [P] `ventana.service.ts`: fail-closed con error controlado
- [x] T021 [P] `notificaciones.service.ts`/frontend: no exponer `detalleError`
- [x] T022 Script `retencion.ts` con `--dry-run`, `--confirm`, `--revisor` y auditoría

## Fase 5 — Datos y documentación

- [x] T023 Script `limpiar-datos-prueba.sql` y ejecución en `cafe_itsh` tras respaldo
- [x] T024 [P] `verificar-bd.sql` y `Docs/operacion/backups.md`
- [x] T025 [P] `Docs/privacidad/aviso-de-privacidad.md` (responsable pendiente)
- [x] T026 [P] `Docs/privacidad/registro-de-tratamiento.md` y `politica-de-retencion.md`
- [x] T027 Actualizar `Docs/ejecutar-migraciones.md`, `docs/sprints.md`, `Docs/qa/inventario-pruebas.md`

## Fase 6 — Verificación

- [x] T028 Backend: `test`, `typecheck`, `build`
- [x] T029 Frontend: `test`, `lint`, `typecheck`, `build`
- [x] T030 Integración: `test:integration` contra `cafe_itsh_test`
- [x] T031 Auditoría npm y verificación final de BD

## Definition of Done

- Sin dependencias nuevas; sin cambios en producción; consentimiento registrado; respaldo y auditoría presentes; suites en verde.
