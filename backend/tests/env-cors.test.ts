import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('dotenv/config', () => ({}));

const original = {
  nodeEnv: process.env.NODE_ENV,
  corsOrigin: process.env.CORS_ORIGIN,
  jwtSecret: process.env.JWT_SECRET,
};

afterEach(() => {
  vi.resetModules();

  for (const [clave, valor] of Object.entries(original)) {
    if (valor === undefined) {
      delete process.env[clave];
    } else {
      process.env[clave] = valor;
    }
  }
});

describe('env.corsOrigin', () => {
  it('exige CORS_ORIGIN en producción', async () => {
    process.env.NODE_ENV = 'production';
    process.env.JWT_SECRET = 'x'.repeat(32);
    delete process.env.CORS_ORIGIN;

    await expect(import('../src/config/env')).rejects.toThrow('CORS_ORIGIN');
  });

  it('conserva localhost:5173 en pruebas cuando CORS_ORIGIN no está configurada', async () => {
    process.env.NODE_ENV = 'test';
    delete process.env.CORS_ORIGIN;

    const { env } = await import('../src/config/env');

    expect(env.corsOrigin).toBe('http://localhost:5173');
  });
});
