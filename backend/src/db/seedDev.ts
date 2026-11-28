import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { env } from '../config/env';

const DIRECTORIO_SEEDS = path.resolve(__dirname, '..', '..', '..', 'database', 'seeds', 'desarrollo');

export async function sembrarDesarrollo(): Promise<void> {
  if (env.esProduccion) {
    throw new Error('Los seeds de desarrollo están prohibidos en producción');
  }

  const conexion = await mysql.createConnection({
    uri: env.databaseUrl,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    const archivos = fs
      .readdirSync(DIRECTORIO_SEEDS)
      .filter((archivo) => archivo.endsWith('.sql'))
      .sort();

    for (const archivo of archivos) {
      const contenido = fs.readFileSync(path.join(DIRECTORIO_SEEDS, archivo), 'utf8');
      console.log(`> Sembrando ${archivo}...`);
      await conexion.query(contenido);
      console.log(`  OK ${archivo}`);
    }

    console.log('Seeds de desarrollo aplicados.');
  } finally {
    await conexion.end();
  }
}

if (require.main === module) {
  sembrarDesarrollo()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Error al sembrar datos de desarrollo:', error);
      process.exit(1);
    });
}
