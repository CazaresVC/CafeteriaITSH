import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import mysql, { type RowDataPacket } from 'mysql2/promise';
import { env } from '../config/env';

const DIRECTORIO_MIGRACIONES = path.resolve(
  __dirname,
  '..',
  '..',
  '..',
  'database',
  'migrations',
);

interface ConfiguracionMigracion {
  esProduccion: boolean;
  databaseUrl: string;
  databaseUrlMigracion: string | null;
}

export function resolverUrlMigracion(config: ConfiguracionMigracion): string {
  if (!config.esProduccion) {
    return config.databaseUrlMigracion ?? config.databaseUrl;
  }

  if (!config.databaseUrlMigracion) {
    throw new Error('Falta la variable de entorno obligatoria: DATABASE_URL_MIGRACION');
  }

  if (config.databaseUrlMigracion === config.databaseUrl) {
    throw new Error('DATABASE_URL_MIGRACION debe usar un usuario distinto de DATABASE_URL');
  }

  return config.databaseUrlMigracion;
}

export async function aplicarMigraciones(): Promise<void> {
  const conexion = await mysql.createConnection({
    uri: resolverUrlMigracion(env),
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    await conexion.query(
      `CREATE TABLE IF NOT EXISTS migracion_aplicada (
         id          INT NOT NULL AUTO_INCREMENT,
         archivo     VARCHAR(255) NOT NULL,
         checksum    VARCHAR(64) NULL,
         aplicada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
         PRIMARY KEY (id),
         UNIQUE KEY uq_migracion_archivo (archivo)
       ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
    );

    await conexion.query(`
      SET @existe := (
        SELECT COUNT(*) FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'migracion_aplicada'
           AND COLUMN_NAME = 'checksum'
      );
      SET @sql := IF(
        @existe = 0,
        'ALTER TABLE migracion_aplicada ADD COLUMN checksum VARCHAR(64) NULL',
        'SELECT 1'
      );
      PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
    `);

    const [aplicadas] = await conexion.query<RowDataPacket[]>(
      'SELECT archivo, checksum FROM migracion_aplicada',
    );
    const checksums = new Map(
      aplicadas.map((fila) => [String(fila.archivo), fila.checksum ? String(fila.checksum) : null]),
    );

    const archivos = fs
      .readdirSync(DIRECTORIO_MIGRACIONES)
      .filter((archivo) => archivo.endsWith('.sql'))
      .sort();

    for (const archivo of archivos) {
      const contenido = fs.readFileSync(path.join(DIRECTORIO_MIGRACIONES, archivo), 'utf8');
      const checksum = crypto.createHash('sha256').update(contenido).digest('hex');
      const anterior = checksums.get(archivo);

      if (anterior !== undefined) {
        if (anterior && anterior !== checksum) {
          console.warn(`! ${archivo} cambió después de aplicarse; revisa la migración`);
        }
        console.log(`= ${archivo} (ya aplicada)`);
        continue;
      }

      console.log(`> Aplicando ${archivo}...`);
      await conexion.query(contenido);
      await conexion.query('INSERT INTO migracion_aplicada (archivo, checksum) VALUES (?, ?)', [
        archivo,
        checksum,
      ]);
      console.log(`  OK ${archivo}`);
    }

    console.log('Migraciones al día.');
  } finally {
    await conexion.end();
  }
}

if (require.main === module) {
  aplicarMigraciones()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Error al aplicar las migraciones:', error);
      process.exit(1);
    });
}
