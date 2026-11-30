import 'dotenv/config';

function requerido(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor || valor.trim() === '') {
    throw new Error(`Falta la variable de entorno obligatoria: ${nombre}`);
  }
  return valor;
}

function numero(nombre: string, valorPorDefecto: number): number {
  const crudo = process.env[nombre];
  const valor = crudo === undefined ? valorPorDefecto : Number(crudo);
  if (!Number.isFinite(valor)) {
    throw new Error(`La variable de entorno ${nombre} debe ser numérica`);
  }
  return valor;
}

function bandera(nombre: string, valorPorDefecto: boolean): boolean {
  const crudo = process.env[nombre];
  if (crudo === undefined || crudo === '') {
    return valorPorDefecto;
  }
  if (crudo === 'true') return true;
  if (crudo === 'false') return false;
  throw new Error(`La variable de entorno ${nombre} debe ser true o false`);
}

function secretoJwt(): string {
  const secreto = requerido('JWT_SECRET');
  if (process.env.NODE_ENV === 'production' && secreto.length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres en producción');
  }
  return secreto;
}

function origenCors(): string {
  if (process.env.NODE_ENV === 'production') {
    return requerido('CORS_ORIGIN');
  }
  return process.env.CORS_ORIGIN ?? 'http://localhost:5173';
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  esProduccion: process.env.NODE_ENV === 'production',
  port: numero('PORT', 3000),
  databaseUrl: requerido('DATABASE_URL'),
  databaseUrlMigracion: process.env.DATABASE_URL_MIGRACION ?? null,
  dbConnectionLimit: numero('DB_CONNECTION_LIMIT', 10),
  dbMaxIdle: process.env.DB_MAX_IDLE === undefined ? undefined : numero('DB_MAX_IDLE', 10),
  dbQueueLimit: numero('DB_QUEUE_LIMIT', 0),
  dbConnectTimeoutMs: numero('DB_CONNECT_TIMEOUT_MS', 10_000),
  dbIdleTimeoutMs: numero('DB_IDLE_TIMEOUT_MS', 1_000),
  dbEnableKeepAlive: bandera('DB_ENABLE_KEEP_ALIVE', true),
  dbKeepAliveInitialDelayMs: numero('DB_KEEP_ALIVE_INITIAL_DELAY_MS', 0),
  jwtSecret: secretoJwt(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '2h',
  corsOrigin: origenCors(),
  bcryptCost: 10,
  pedidoVentanaInicio: process.env.PEDIDO_VENTANA_INICIO ?? '00:00',
  pedidoVentanaFin: process.env.PEDIDO_VENTANA_FIN ?? '23:59',
  pedidoAnticipacionMin: numero('PEDIDO_ANTICIPACION_MIN', 10),
  notificationProvider: process.env.NOTIFICATION_PROVIDER ?? 'in-app',
  notificationApiKey: process.env.NOTIFICATION_API_KEY,
  notificationApiUrl: process.env.NOTIFICATION_API_URL,
  notificationTimeoutMs: numero('NOTIFICATION_TIMEOUT_MS', 5_000),
  privacidadAvisoVersion: process.env.PRIVACIDAD_AVISO_VERSION ?? 'v1.0',
  privacidadResponsableNombre: process.env.PRIVACIDAD_RESPONSABLE_NOMBRE ?? null,
  privacidadResponsableCorreo: process.env.PRIVACIDAD_RESPONSABLE_CORREO ?? null,
  retencionPedidosMeses: numero('RETENCION_PEDIDOS_MESES', 12),
  retencionPagosAnios: numero('RETENCION_PAGOS_ANIOS', 5),
  retencionNotificacionesMeses: numero('RETENCION_NOTIFICACIONES_MESES', 6),
  retencionCuentasInactivasMeses: numero('RETENCION_CUENTAS_INACTIVAS_MESES', 24),
} as const;

export const esProduccion = env.nodeEnv === 'production';
