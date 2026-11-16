import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { redisConnection } from './config/redis.js';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import { requireAuth } from './middleware/auth.js';
import { stats } from './controllers/dashboardController.js';
import { asyncHandler } from './utils/asyncHandler.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.frontendOrigin.split(',').map((value) => value.trim()), credentials: true }));
app.use(express.json({ limit: '256kb' }));
app.use('/api', rateLimit({
  windowMs: env.apiRateWindowMs,
  limit: env.apiRateMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: { code: 'API_RATE_LIMITED', message: 'Too many requests. Please try again shortly.' } },
}));
app.use('/api/auth', rateLimit({
  windowMs: env.authRateWindowMs,
  limit: env.authRateMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: { code: 'AUTH_RATE_LIMITED', message: 'Too many sign-in attempts. Please try again shortly.' } },
}), authRoutes);
app.use('/api/emails', emailRoutes);
app.get('/api/dashboard/stats', requireAuth, stats);
app.get('/api/health', asyncHandler(async (_req, res) => {
  let redisReady = false;
  let timeout;
  try {
    redisReady = await Promise.race([
      redisConnection.ping().then((value) => value === 'PONG').catch(() => false),
      new Promise((resolve) => { timeout = setTimeout(() => resolve(false), 2000); }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
  const mongoReady = mongoose.connection.readyState === 1;
  const healthy = mongoReady && redisReady;
  res.status(healthy ? 200 : 503).json({ success: healthy, data: { status: healthy ? 'ok' : 'degraded', mongodb: mongoReady ? 'connected' : 'disconnected', redis: redisReady ? 'connected' : 'disconnected', timestamp: new Date().toISOString() } });
}));
app.use(notFoundHandler);
app.use(errorHandler);
