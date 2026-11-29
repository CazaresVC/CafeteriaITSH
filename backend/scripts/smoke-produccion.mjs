const BASE_URL = process.env.API_URL ?? 'http://127.0.0.1:3000';
const TIEMPO_ESPERA = Number(process.env.SMOKE_TIMEOUT_MS ?? 5000);

function urlBase() {
  try {
    return new URL(BASE_URL);
  } catch {
    throw new Error('API_URL no es una URL válida');
  }
}

async function obtener(ruta) {
  const respuesta = await fetch(new URL(ruta, urlBase()), {
    method: 'GET',
    signal: AbortSignal.timeout(TIEMPO_ESPERA),
  });

  if (!respuesta.ok) {
    throw new Error(`${ruta} respondió ${respuesta.status}`);
  }

  return respuesta;
}

function assetDelHtml(html) {
  const coincidencia = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/);
  if (!coincidencia?.[1]) {
    throw new Error('El HTML de la SPA no contiene un asset para verificar');
  }
  return coincidencia[1];
}

async function main() {
  const base = urlBase();
  const resultado = [];

  const salud = await obtener('/api/health');
  const cuerpoSalud = await salud.json();
  if (cuerpoSalud?.estado !== 'ok') {
    throw new Error('/api/health no devolvió estado ok');
  }
  resultado.push({ ruta: '/api/health', estado: salud.status });

  const raiz = await obtener('/');
  const html = await raiz.text();
  resultado.push({ ruta: '/', estado: raiz.status });

  const asset = assetDelHtml(html);
  const respuestaAsset = await obtener(asset);
  resultado.push({ ruta: asset, estado: respuestaAsset.status });

  console.log(`Smoke read-only correcto contra ${base.origin}`);
  console.table(resultado);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
