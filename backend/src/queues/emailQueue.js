import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis.js';

export const emailQueue = new Queue('scheduled-emails', {
  connection: redisConnection,
  defaultJobOptions: { removeOnComplete: { count: 1000 }, removeOnFail: { count: 5000 } },
});
