import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import request from 'supertest';

vi.mock('../src/config/db', () => ({
  query: vi.fn(),
  pool: {},
  cerrarPool: vi.fn(),
  conTransaccion: vi.fn(),
}));

import app from '../src/app';
import { conTransaccion, query } from '../src/config/db';
import { firmarToken } from '../src/utils/jwt';

const queryMock = query as unknown as Mock;
const conTransaccionMock = conTransaccion as unknown as Mock;
let connExecute: Mock;

const CLIENTE = {
  id: 9,
  nombre: 'Alumno',
  correo: 'alumno@cafeitsh.local',
  activo: 1,
  rol: 'usuario',
};

const COOKIE = () => [`token=${firmarToken({ sub: 9, rol: 'usuario' })}`];

beforeEach(() => {
  queryMock.mockReset();
  conTransaccionMock.mockReset();
  connExecute = vi.fn(async (sql: string, parametros: unknown[]) => [await queryMock(sql, parametros)]);
  conTransaccionMock.mockImplementation(async (fn: (conn: unknown) => Promise<unknown>) =>
    fn({ execute: connExecute }),
  );
});

describe('US5 — privacidad', () => {
  it('exporta los datos propios en camelCase', async () => {
    queryMock
      .mockResolvedValueOnce([CLIENTE])
      .mockResolvedValueOnce([{
        id: 9,
        nombre: 'Alumno',
        correo: 'alumno@cafeitsh.local',
        rol: 'usuario',
        activo: 1,
        creadoEn: '2026-10-13 10:00:00',
        eliminadoEn: null,
      }])
      .mockResolvedValueOnce([{
        tipo: 'aviso_privacidad',
        version: 'v1.0',
        aceptadoEn: '2026-10-13 10:00:00',
        revocadoEn: null,
      }])
      .mockResolvedValueOnce([{
        id: 7,
        numero: 'ITS-20261013-0009',
        estado: 'Pagado',
        total: '60.00',
        creadoEn: '2026-10-13 10:05:00',
      }])
      .mockResolvedValueOnce([{
        id: 1,
        pedidoNumero: 'ITS-20261013-0009',
        metodo: 'online',
        monto: '60.00',
        fecha: '2026-10-13 10:06:00',
      }])
      .mockResolvedValueOnce([{
        id: 3,
        pedidoNumero: 'ITS-20261013-0009',
        tipo: 'pedido_listo',
        estadoEnvio: 'enviada',
        fecha: '2026-10-13 10:30:00',
      }]);

    const res = await request(app).get('/api/privacidad/exportar').set('Cookie', COOKIE());

    expect(res.status).toBe(200);
    expect(res.body.usuario).toMatchObject({ id: 9, activo: true, eliminadoEn: null });
    expect(res.body.consentimientos[0]).toMatchObject({ version: 'v1.0', revocadoEn: null });
    expect(res.body.pedidos[0].total).toBe(60);
    expect(res.body.pagos[0].monto).toBe(60);
    expect(res.body.notificaciones[0].estadoEnvio).toBe('enviada');
  });

  it('anonimiza al usuario propio y audita la acción', async () => {
    queryMock
      .mockResolvedValueOnce([CLIENTE])
      .mockResolvedValueOnce([{ id: 9 }])
      .mockResolvedValueOnce({ affectedRows: 1 })
      .mockResolvedValueOnce({ affectedRows: 2 })
      .mockResolvedValueOnce({ affectedRows: 1 })
      .mockResolvedValueOnce([{ eliminadoEn: '2026-11-28 12:00:00' }])
      .mockResolvedValueOnce({ affectedRows: 1 });

    const res = await request(app).delete('/api/privacidad/mios').set('Cookie', COOKIE());

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ anonimizado: true, eliminadoEn: '2026-11-28 12:00:00' });
    const consulta = queryMock.mock.calls.find(([sql]) => String(sql).includes('FOR UPDATE'));
    expect(String(consulta?.[0])).toContain('FOR UPDATE');
  });

  it('revoca el consentimiento y limpia las columnas del usuario', async () => {
    queryMock
      .mockResolvedValueOnce([CLIENTE])
      .mockResolvedValueOnce([{ id: 9 }])
      .mockResolvedValueOnce({ affectedRows: 1 })
      .mockResolvedValueOnce({ affectedRows: 1 })
      .mockResolvedValueOnce([{ revocadoEn: '2026-11-28 12:00:00' }])
      .mockResolvedValueOnce({ affectedRows: 1 });

    const res = await request(app)
      .patch('/api/privacidad/consentimiento')
      .set('Cookie', COOKIE())
      .send({ version: 'v1.0', acepta: false });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ tipo: 'aviso_privacidad', version: 'v1.0', revocadoEn: '2026-11-28 12:00:00' });
  });

  it('rechaza una versión de Aviso vigente con 400', async () => {
    queryMock.mockResolvedValueOnce([CLIENTE]);

    const res = await request(app)
      .patch('/api/privacidad/consentimiento')
      .set('Cookie', COOKIE())
      .send({ version: 'v0.9', acepta: true });

    expect(res.status).toBe(400);
  });
});
