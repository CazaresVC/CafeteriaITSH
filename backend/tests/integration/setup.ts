import 'dotenv/config';
import { afterAll, beforeAll } from 'vitest';
import { validarEntornoIntegracion } from '../seguridad-db';

const urlIntegracion = validarEntornoIntegracion({
  nodeEnv: process.env.NODE_ENV,
  databaseUrlTest: process.env.DATABASE_URL_TEST,
});

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = urlIntegracion;
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'secreto-solo-para-integracion';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '1h';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
process.env.PEDIDO_VENTANA_INICIO = '00:00';
process.env.PEDIDO_VENTANA_FIN = '23:59';
process.env.PEDIDO_ANTICIPACION_MIN = '0';
process.env.PRIVACIDAD_AVISO_VERSION = process.env.PRIVACIDAD_AVISO_VERSION ?? 'v1.0';

beforeAll(async () => {
  const { aplicarMigraciones } = await import('../../src/db/migrate');
  await aplicarMigraciones();

  const { query } = await import('../../src/config/db');
  await query(
    `INSERT IGNORE INTO menu_dia (fecha, platillo_id, precio, disponible, especial)
     SELECT CURDATE(), id, 12.50, 1, 0 FROM platillo
      WHERE nombre = 'Café de olla' LIMIT 1`,
  );
});

afterAll(async () => {
  const { cerrarPool } = await import('../../src/config/db');
  await cerrarPool();
});
