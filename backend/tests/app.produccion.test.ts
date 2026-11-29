import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const queryMock = vi.hoisted(() => vi.fn());

vi.mock('../src/config/db', () => ({
  query: queryMock,
  pool: {},
  cerrarPool: vi.fn(),
  conTransaccion: vi.fn(),
}));

let crearApp: typeof import('../src/app').crearApp;

describe('app en modo producción', () => {
  beforeAll(async () => {
    ({ crearApp } = await import('../src/app'));
  });

  beforeEach(() => {
    queryMock.mockReset();
    queryMock.mockResolvedValue([]);
  });

  it('mantiene la respuesta de health cuando MySQL responde', async () => {
    const respuesta = await request(crearApp()).get('/api/health');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ estado: 'ok' });
  });

  it('devuelve 503 controlado cuando MySQL falla', async () => {
    queryMock.mockRejectedValueOnce(new Error('sin bd'));

    const respuesta = await request(crearApp()).get('/api/health');

    expect(respuesta.status).toBe(503);
    expect(respuesta.body).toEqual({
      error: { codigo: 'SERVICIO_NO_DISPONIBLE', mensaje: 'Servicio no disponible' },
    });
  });

  it('conserva el 404 uniforme de la API', async () => {
    const respuesta = await request(crearApp()).get('/api/ruta-inexistente');

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({
      error: { codigo: 'NO_ENCONTRADO', mensaje: 'Recurso no encontrado' },
    });
  });
});
