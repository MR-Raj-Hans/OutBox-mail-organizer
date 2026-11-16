import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { redisConnection } from './config/redis.js';
import { emailQueue } from './queues/emailQueue.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

await connectDatabase();
await redisConnection.ping();
const server = app.listen(env.port, () => logger.info({ port: env.port }, 'Outbox API listening'));

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down API');
  server.close(async () => {
    await Promise.allSettled([emailQueue.close(), redisConnection.quit()]);
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
