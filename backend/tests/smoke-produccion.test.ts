import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';

const ejecutar = promisify(execFile);
const script = resolve(__dirname, '../scripts/smoke-produccion.mjs');

function servidorDePrueba(peticiones: Array<{ metodo: string; ruta: string }>) {
  return createServer((solicitud, respuesta) => {
    const ruta = solicitud.url ?? '/';
    peticiones.push({ metodo: solicitud.method ?? '', ruta });

    if (solicitud.method !== 'GET') {
      respuesta.writeHead(405).end();
      return;
    }

    if (ruta === '/api/health') {
      respuesta.writeHead(200, { 'content-type': 'application/json' });
      respuesta.end(JSON.stringify({ estado: 'ok' }));
      return;
    }

    if (ruta === '/') {
      respuesta.writeHead(200, { 'content-type': 'text/html' });
      respuesta.end(
        '<!doctype html><html><body><script type="module" crossorigin src="/assets/app.js"></script></body></html>',
      );
      return;
    }

    if (ruta === '/assets/app.js') {
      respuesta.writeHead(200, { 'content-type': 'text/javascript' });
      respuesta.end('console.log("ok")');
      return;
    }

    respuesta.writeHead(404).end();
  });
}

async function escuchar(servidor: ReturnType<typeof createServer>) {
  await new Promise<void>((resolver, rechazar) => {
    servidor.once('error', rechazar);
    servidor.listen(0, '127.0.0.1', () => resolver());
  });
  return (servidor.address() as AddressInfo).port;
}

async function cerrar(servidor: ReturnType<typeof createServer>) {
  await new Promise<void>((resolver, rechazar) => {
    servidor.close((error) => (error ? rechazar(error) : resolver()));
  });
}

describe('smoke-produccion.mjs', () => {
  it('solo realiza GET a health, raíz y asset de la SPA', async () => {
    const peticiones: Array<{ metodo: string; ruta: string }> = [];
    const servidor = servidorDePrueba(peticiones);
    const puerto = await escuchar(servidor);

    try {
      const { stdout } = await ejecutar(process.execPath, [script], {
        env: {
          ...process.env,
          API_URL: `http://127.0.0.1:${puerto}`,
          SMOKE_TIMEOUT_MS: '2000',
        },
      });

      expect(stdout).toContain('Smoke read-only correcto');
      expect(peticiones.map((peticion) => peticion.metodo)).toEqual(['GET', 'GET', 'GET']);
      expect(peticiones.map((peticion) => peticion.ruta)).toEqual([
        '/api/health',
        '/',
        '/assets/app.js',
      ]);
    } finally {
      await cerrar(servidor);
    }
  }, 10_000);
});
