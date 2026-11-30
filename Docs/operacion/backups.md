# Respaldos y recuperación — Cafetería ITSH

## Respaldo previo al Sprint 11

Se creó `backup-antes-privacidad.sql` en la raíz del proyecto antes de aplicar cambios de privacidad a `cafe_itsh`.

Comando usado (PowerShell, cliente MySQL 9.7.2):

```powershell
& 'C:\mysql-9.7.2-winx64\bin\mysqldump.exe' `
  -u cafe_admin -p -h 127.0.0.1 -P 3306 `
  --single-transaction --routines --triggers --events `
  --default-character-set=utf8mb4 `
  --no-tablespaces --skip-masking-policies --skip-column-statistics `
  --databases cafe_itsh > C:\cafeITSH\backup-antes-privacidad.sql
```

Verificación: 26,593 bytes y 24 coincidencias de `CREATE TABLE` / `INSERT INTO` (12 tablas con datos).

## Restauración

**No restaurar sobre producción.** Para un entorno local:

```powershell
& 'C:\mysql-9.7.2-winx64\bin\mysql.exe' -u root -p < C:\cafeITSH\backup-antes-privacidad.sql
```

Para una base ya existente, crearla primero con `utf8mb4_unicode_ci` y cargar el archivo con `source` desde el cliente interactivo si `<` no está disponible.

## Base de pruebas aislada

```sql
CREATE DATABASE IF NOT EXISTS cafe_itsh_test
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'cafe_test'@'127.0.0.1' IDENTIFIED BY '<password-test-local>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, REFERENCES, INDEX, ALTER
  ON cafe_itsh_test.* TO 'cafe_test'@'127.0.0.1';
FLUSH PRIVILEGES;
```

`backend/.env` debe definir:

```dotenv
DATABASE_URL_TEST=mysql://<usuario-test>:<password-test-local>@127.0.0.1:3306/cafe_itsh_test
```

Las pruebas de integración usan `DATABASE_URL_TEST`, aplican migraciones y limpian sus propios datos. Nunca apuntan a `cafe_itsh`.
El valor de `<password-test-local>` se inyecta por entorno y no se versiona; las pruebas crean sus propios usuarios con credenciales de fixture.

## Verificación final

```powershell
& 'C:\mysql-9.7.2-winx64\bin\mysql.exe' -u cafe_admin -p -h 127.0.0.1 cafe_itsh < backend\scripts\verificar-bd.sql
```

El script revisa tablas, migraciones, huérfanos, duplicados, cobertura de consentimiento, datos demo residuales y fechas de menú.

## Verificación Docker local (Sprint 12)

El `Dockerfile` de la raíz copia solo `001`, `002`, `004` y `006` en `/app/database/migrations/`;
no incluye `database/seeds/`. La prueba local de arranque usa un contenedor MySQL **nuevo** y
descartable con una base aislada `cafe_itsh_test`. El usuario `cafe_test` documentado arriba solo
tiene grant desde `127.0.0.1` y no es alcanzable desde otro contenedor, por lo que esa prueba
crea su propio usuario temporal. No se modifica `cafeitsh-mysql` ni se ejecutan migraciones:
`/api/health` solo hace `SELECT 1`.

En producción (Railway) sigue siendo obligatorio activar PITR antes de la primera migración y
mantener usuarios separados `cafe_app` (DML) y `cafe_migrate` (DDL/DML). La imagen no contiene
secretos; las variables se inyectan en runtime.
