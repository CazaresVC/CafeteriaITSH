# Checklist: Requisitos de la spec 012

## Documentación y seguridad

- [x] Spec 012 creada con 6 fases y 6 correcciones.
- [x] Plan revisado con compuertas A–E antes de migrar o desplegar.
- [x] Research confirma versión real de `mysql2@3.24.5` y prohibición de `acquireTimeout`.
- [x] Quickstart documenta compilados, credenciales ficticias centralizadas y respaldo sin imprimir secretos reales.
- [x] No se han ejecutado migraciones, seeds, despliegues ni escrituras en producción.
- [x] Compilados verificados: `backend/dist/server.js`, `backend/dist/db/migrate.js`, `frontend/dist/index.html`.
- [x] Imagen Docker construida e inspeccionada: 4 migraciones autorizadas, sin `.env` ni seeds.
- [x] Arranque local verificado con MySQL temporal aislado: health 200, SPA 200 y 404 uniforme.
- [x] Sin secretos reales en repo, docs ni logs; ninguna credencial de producción versionada (SC-008).
- [x] Credenciales ficticias/de desarrollo centralizadas, etiquetadas y sin duplicados en docs/seeds (FR-016).
- [x] Configuración local documentada mediante placeholders, sin valores concretos.
- [ ] Configuración operativa pendiente en Railway: secretos reales y permisos `cafe_app`/`cafe_migrate` verificados sin imprimirlos (FR-021).
- [ ] PITR/backup verificado antes de la primera migración.

## Hosting

- [ ] Un único servicio de Railway sirve API y SPA.
- [ ] `/api/health` verifica MySQL sin exponer detalles internos.
- [ ] Rutas SPA recargan desde el mismo dominio.
- [ ] `/api/*` inexistente conserva 404 uniforme.
- [ ] Cookies de producción `httpOnly`, `sameSite=lax`, `secure`.
- [ ] Configuración desde `Dockerfile` en la raíz; sin Build Command, `railway.json` ni `.railway/`.

## Base de datos

- [ ] `cafe_itsh_prod` creada con `utf8mb4_unicode_ci`.
- [ ] Usuario de ejecución con DML y usuario de migración con DDL/DML separados.
- [ ] `DATABASE_URL` y `DATABASE_URL_MIGRACION` apuntan a usuarios distintos.
- [ ] Opciones mysql2 válidas para `3.24.5`.
- [ ] Solo migraciones `001`, `002`, `004`, `006`.
- [ ] Seeds de desarrollo nunca ejecutados en producción.
- [ ] 15 tablas verificadas y checksums coherentes.

## Pruebas y evidencia

- [x] Script de smoke read-only creado y verificado localmente; ejecución en producción pendiente.
- [x] Integración rechaza ejecutarse contra producción.
- [x] Backend: test 141/141, typecheck, build e integración 5/5 en verde.
- [x] Frontend: lint, typecheck, test 38/38 y build en verde.
- [x] Sin dependencias npm nuevas.
- [x] Sin secretos, PII ni stack traces en logs/respuestas locales.
- [x] Documentación y sprints actualizados con evidencia local; fecha/hora de PITR y evidencia definitiva pendientes.

## Bloqueadores externos

- [ ] Responsable del tratamiento recibido y documentado.
- [ ] Correo y domicilio de contacto recibidos y documentados.
- [ ] Revisión jurídica del Aviso completada.
- [ ] Publicación final autorizada solo tras datos legales reales.
