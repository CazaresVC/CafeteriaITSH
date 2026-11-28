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

CREATE USER IF NOT EXISTS 'cafe_test'@'127.0.0.1' IDENTIFIED BY 'CafeTest2026';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, REFERENCES, INDEX, ALTER
  ON cafe_itsh_test.* TO 'cafe_test'@'127.0.0.1';
FLUSH PRIVILEGES;
```

`backend/.env` debe definir:

```dotenv
DATABASE_URL_TEST=mysql://cafe_test:CafeTest2026@127.0.0.1:3306/cafe_itsh_test
```

Las pruebas de integración usan `DATABASE_URL_TEST`, aplican migraciones y limpian sus propios datos. Nunca apuntan a `cafe_itsh`.

## Verificación final

```powershell
& 'C:\mysql-9.7.2-winx64\bin\mysql.exe' -u cafe_admin -p -h 127.0.0.1 cafe_itsh < backend\scripts\verificar-bd.sql
```

El script revisa tablas, migraciones, huérfanos, duplicados, cobertura de consentimiento, datos demo residuales y fechas de menú.
