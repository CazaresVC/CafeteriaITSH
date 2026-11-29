const ANFITRIONES_PERMITIDOS = new Set(['127.0.0.1', 'localhost', '::1', 'mysql']);

type OpcionesEntornoIntegracion = {
  nodeEnv?: string;
  databaseUrlTest?: string;
};

export function validarEntornoIntegracion({
  nodeEnv = 'test',
  databaseUrlTest,
}: OpcionesEntornoIntegracion = {}) {
  if (nodeEnv === 'production') {
    throw new Error('Las pruebas de integración están prohibidas en producción');
  }

  if (!databaseUrlTest) {
    throw new Error('DATABASE_URL_TEST es obligatoria para pruebas de integración');
  }

  let url;
  try {
    url = new URL(databaseUrlTest);
  } catch {
    throw new Error('DATABASE_URL_TEST no es una URL válida');
  }

  const anfitrion = url.hostname.toLowerCase();
  if (!ANFITRIONES_PERMITIDOS.has(anfitrion)) {
    throw new Error('DATABASE_URL_TEST debe apuntar a un anfitrión de pruebas local o de CI');
  }

  let baseDeDatos;
  try {
    baseDeDatos = decodeURIComponent(url.pathname.replace(/^\//, ''));
  } catch {
    throw new Error('DATABASE_URL_TEST contiene un nombre de base inválido');
  }

  if (!/(^|_)test$/i.test(baseDeDatos) || /(prod|produccion|production)/i.test(baseDeDatos)) {
    throw new Error('DATABASE_URL_TEST debe usar una base de datos de prueba sufijada _test');
  }

  return databaseUrlTest;
}
