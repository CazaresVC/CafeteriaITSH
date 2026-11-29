import { afterEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import { obtenerProveedor } from '../src/services/notificacion.provider';

const fetchMock = vi.hoisted(() => vi.fn());

const envMutable = env as unknown as {
  notificationApiKey?: string;
  notificationApiUrl?: string;
  notificationTimeoutMs: number;
};

const original = {
  notificationApiKey: envMutable.notificationApiKey,
  notificationApiUrl: envMutable.notificationApiUrl,
  notificationTimeoutMs: envMutable.notificationTimeoutMs,
};

afterEach(() => {
  envMutable.notificationApiKey = original.notificationApiKey;
  envMutable.notificationApiUrl = original.notificationApiUrl;
  envMutable.notificationTimeoutMs = original.notificationTimeoutMs;
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('proveedor externo de notificaciones', () => {
  it('envía la señal de timeout configurada', async () => {
    envMutable.notificationApiKey = 'clave-de-prueba';
    envMutable.notificationApiUrl = 'https://example.invalid/notificaciones';
    envMutable.notificationTimeoutMs = 1234;
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal('fetch', fetchMock);

    const resultado = await obtenerProveedor().enviar({
      tipo: 'pedido_listo',
      numero: 'ITS-1',
      pedidoId: 1,
      destinatarioUsuarioId: 2,
    });

    expect(resultado.exito).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://example.invalid/notificaciones',
      expect.objectContaining({
        method: 'POST',
        signal: expect.any(AbortSignal),
      }),
    );
  });
});
