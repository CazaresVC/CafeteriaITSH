import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import usuariosRoutes from './routes/usuarios.routes';
import platillosRoutes from './routes/platillos.routes';
import menuRoutes from './routes/menu.routes';
import pedidosRoutes from './routes/pedidos.routes';
import notificacionesRoutes from './routes/notificaciones.routes';
import privacidadRoutes from './routes/privacidad.routes';
import { onPedidoListo } from './services/eventosPedido';
import * as notificacionesService from './services/notificaciones.service';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import { env } from './config/env';
import { query } from './config/db';

const RAIZ_FRONTEND = path.resolve(__dirname, '..', '..', 'frontend', 'dist');

onPedidoListo((evento) => notificacionesService.emitirPedidoListo(evento));

export function crearApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', async (_req, res) => {
    try {
      await query('SELECT 1 AS ok');
      res.status(200).json({ estado: 'ok' });
    } catch {
      res.status(503).json({
        error: { codigo: 'SERVICIO_NO_DISPONIBLE', mensaje: 'Servicio no disponible' },
      });
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/usuarios', usuariosRoutes);
  app.use('/api/platillos', platillosRoutes);
  app.use('/api/menu', menuRoutes);
  app.use('/api/pedidos', pedidosRoutes);
  app.use('/api/notificaciones', notificacionesRoutes);
  app.use('/api/privacidad', privacidadRoutes);
  app.use('/api', notFoundHandler);

  app.use(express.static(RAIZ_FRONTEND, { index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(RAIZ_FRONTEND, 'index.html'), (error) => {
      if (error) next();
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = crearApp();

export default app;
