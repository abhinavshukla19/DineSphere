// Express application factory — middleware + routes, no server binding here.

import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env, isProd } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.clientOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  if (!isProd) app.use(morgan('dev'));

  app.get('/', (_req, res) =>
    res.json({ service: 'DineSphere API', version: 'v1', docs: '/api/v1/health' })
  );

  // All API endpoints live under /api/v1 (matches the frontend's VITE_API_URL).
  app.use('/api/v1', apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
