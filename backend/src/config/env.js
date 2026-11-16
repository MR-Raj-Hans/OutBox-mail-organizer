import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const localEnv = resolve(process.cwd(), '.env');
const parentEnv = resolve(process.cwd(), '..', '.env');
dotenv.config({ path: existsSync(localEnv) ? localEnv : parentEnv });

const number = (key, fallback) => {
  const parsed = Number(process.env[key]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: number('PORT', 4000),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET ?? 'development-secret-change-before-deploying',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/outbox_mail_organizer',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  smtpHost: process.env.SMTP_HOST,
  smtpPort: number('SMTP_PORT', 587),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER,
  smtpPass: process.env.SMTP_PASS,
  emailFrom: process.env.EMAIL_FROM ?? 'Outbox Labs <no-reply@outboxlabs.test>',
  sendMaxPerMinute: number('EMAIL_MAX_PER_MINUTE', 30),
  workerConcurrency: number('EMAIL_WORKER_CONCURRENCY', 5),
  maxAttempts: number('EMAIL_MAX_ATTEMPTS', 5),
  retryDelayMs: number('EMAIL_RETRY_DELAY_MS', 5000),
  reconcileIntervalMs: number('EMAIL_RECONCILE_INTERVAL_MS', 30000),
  processingStaleMs: number('EMAIL_PROCESSING_STALE_MS', 900000),
  authRateWindowMs: number('AUTH_RATE_LIMIT_WINDOW_MS', 900000),
  authRateMax: number('AUTH_RATE_LIMIT_MAX', 30),
  apiRateWindowMs: number('API_RATE_LIMIT_WINDOW_MS', 60000),
  apiRateMax: number('API_RATE_LIMIT_MAX', 120),
  scheduleRateWindowMs: number('SCHEDULE_RATE_LIMIT_WINDOW_MS', 60000),
  scheduleRateMax: number('SCHEDULE_RATE_LIMIT_MAX', 20),
};

if (env.nodeEnv === 'production' && env.jwtSecret === 'development-secret-change-before-deploying') {
  throw new Error('JWT_SECRET must be set in production');
}
