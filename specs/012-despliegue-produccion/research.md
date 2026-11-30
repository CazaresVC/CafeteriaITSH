# Research: Despliegue a producción (Sprint 12)

**Fecha**: 2026-11-28

**Objetivo**: Validar decisiones técnicas para Railway, MySQL y verificaciones sin alterar specs 001–011.

## 1. Usuarios de ejecución y migración separados

- El runtime necesita DML: `SELECT`, `INSERT`, `UPDATE`, `DELETE` sobre `cafe_itsh_prod.*`.
- El Pre-deploy necesita DDL limitado: `CREATE`, `ALTER`, `DROP`, `INDEX`, `REFERENCES`, además de DML.
- `DATABASE_URL` se usa en `backend/src/config/db.ts`.
- `DATABASE_URL_MIGRACION` se usa solo en `backend/src/db/migrate.ts` cuando `NODE_ENV=production`.
- En local/test se mantiene compatibilidad con `DATABASE_URL` y `DATABASE_URL_TEST`.
- **Limitación aceptada**: Railway expone las variables al servicio; la separación es por credenciales, permisos y uso en código. Aislamiento total requeriría un job/service de migración separado.

## 2. Opciones reales de `mysql2`

- `backend/package.json` declara `mysql2: ^3.11.5`.
- `backend/package-lock.json` resuelve `mysql2@3.24.5`; `npm ci` usará esa versión.
- Typings confirmados en `backend/node_modules/mysql2/typings/mysql/lib/Connection.d.ts`:
  - `connectTimeout` (línea ~159)
  - `enableKeepAlive` (~290)
  - `keepAliveInitialDelay` (~295)
  - `maxIdle` (~323)
  - `idleTimeout` (~325)
  - `queueLimit` (~329)
  - `waitForConnections` (~331)
- `backend/node_modules/mysql2/lib/connection_config.js` confirma `connectTimeout`, `keepAliveInitialDelay`, `maxIdle`, `idleTimeout`.
- `acquireTimeout` pertenece a otro driver y **no debe usarse** con `mysql2@3.24.5`.
- La configuración actual de `backend/src/config/db.ts` es válida pero incompleta para producción; se añadirán timeouts/pool sin quitar `uri`, `dateStrings` ni `charset`.

## 3. Smoke de producción vs suites que escriben datos

- `backend/scripts/smoke-perf.mjs`: usa `API_URL`, mide `/api/health` y opcionalmente `/api/menu` con `PERF_COOKIE`; es solo lectura.
- `backend/tests/integration/helpers.ts`: crea usuarios, consentimiento, platillos, menú y limpia datos con DELETE.
- `backend/tests/integration/setup.ts`: exige `DATABASE_URL_TEST`, anfitrión local/CI y base sufijada `_test`; rechaza producción.
- Nuevo `backend/scripts/smoke-produccion.mjs`: sin DB, sin POST/PATCH/DELETE, sin login obligatorio; verifica health, SPA y asset.
- `npm.cmd run test:integration` queda restringido a MySQL de pruebas.

## 4. Migraciones y seeds confirmados

### Migraciones que se aplican

| Archivo | Contenido confirmado |
|---|---|
| `database/migrations/001_crear_esquema.sql` | Esquema base; junto con el resto de migraciones resultan 15 tablas. |
| `database/migrations/002_seed_inicial.sql` | Roles, estados, transiciones y menú de ejemplo con `CURRENT_DATE`; no usuarios demo. |
| `database/migrations/004_notificaciones.sql` | `notificacion.vista`, `idx_notificacion_pedido`, `uq_notificacion_pedido_tipo`. |
| `database/migrations/006_privacidad.sql` | Columnas de privacidad, `consentimiento`, `auditoria_privacidad`, `transicion_rol`, `uq_platillo_nombre`. |

### Seeds que nunca se aplican en producción

| Archivo | Contenido |
|---|---|
| `database/seeds/desarrollo/003_seed_usuarios.sql` | Usuarios demo `admin`, `cajero`, `cocinero`. |
| `database/seeds/desarrollo/005_seed_demo.sql` | Cliente demo, pedido `ITS-DEMO-0001` y notificación demo. |

- `backend/src/db/seedDev.ts` ya bloquea `NODE_ENV=production`.
- El Pre-deploy ejecuta solo `node backend/dist/db/migrate.js`.

## 5. Railway: build, Pre-deploy, backups y PITR

- Según documentación oficial de Railway, Pre-Deploy Command, Start Command y Healthcheck se configuran en Service > Settings > Build/Deploy; el build lo realiza el `Dockerfile` de la raíz.
- Se elige `Dockerfile` en raíz por decisión del responsable; no se crean `railway.json` ni `.railway/`.
- El build multi-stage instala dependencias con `npm ci --prefix` en stages separados y copia solo los compilados.
- La imagen final instala solo dependencias de producción y no incluye `node_modules` de build ni archivos `.env`.
- Pre-deploy usa el migrador compilado para no depender de `tsx` en runtime.
- MySQL de Railway expone variables privadas como `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE` y `MYSQL_URL`; no se publica acceso TCP público.
- PITR: activar desde la pestaña Backups; Railway crea un bucket `MySQL-PITR` y variables `BINLOG_ARCHIVE_*`, luego redeploy. La documentación indica restauración reciente aproximada de 1 minuto y granularidad de 1 segundo; no es retroactivo.

## 6. Datos legales

- `Docs/privacidad/aviso-de-privacidad.md` marca responsable, correo y domicilio como `PENDIENTE`.
- `Docs/privacidad/registro-de-tratamiento.md` también depende del responsable real.
- No se inventarán valores ni se marcará la publicación final como completa hasta recibir y revisar la información real.
- La UI podrá mostrar el Aviso vigente `v1.0` con enlace desde registro.

## Decisiones finales

1. Seis fases conservadas.
2. Cuatro migraciones, dos seeds de desarrollo excluidos.
3. Pago simulado sin cambios.
4. Mismo servicio para SPA y API.
5. Imagen Docker en raíz; Pre-deploy, Start, Healthcheck y variables por dashboard de Railway.
6. Smoke read-only separado de integración.
7. Usuarios MySQL separados por DML/DDL.
8. Opciones mysql2 ajustadas a la versión real instalada.
9. Backups/PITR y credenciales como compuertas previas a migrar/desplegar.
10. Datos legales como bloqueador externo.
