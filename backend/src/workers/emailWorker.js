import { Worker } from 'bullmq';
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { redisConnection } from '../config/redis.js';
import { env } from '../config/env.js';
import { Email } from '../models/Email.js';
import { emailQueue } from '../queues/emailQueue.js';
import { reconcileScheduledEmails } from '../services/emailService.js';
import { getMailer } from '../services/mailer.js';
import { logger } from '../utils/logger.js';

await connectDatabase();
await redisConnection.ping();
await reconcileScheduledEmails();

const worker = new Worker('scheduled-emails', async (job) => {
  const email = await Email.findById(job.data.emailId);
  if (!email || ['cancelled', 'sent', 'failed'].includes(email.status)) return { skipped: true };
  if (new Date(email.scheduledAt).getTime() > Date.now()) {
    // Protect against premature delivery if a delayed queue job is restored incorrectly.
    const waitMs = new Date(email.scheduledAt).getTime() - Date.now();
    const delayed = await emailQueue.add('send-email', job.data, { jobId: `reschedule-${email.id}-${Date.now()}`, delay: waitMs, attempts: env.maxAttempts, backoff: { type: 'exponential', delay: env.retryDelayMs } });
    return { deferred: true, jobId: delayed.id };
  }
  const claimed = await Email.findOneAndUpdate(
    { _id: email._id, status: 'scheduled' },
    { $set: { status: 'sending', lastError: null }, $inc: { attempts: 1 } },
    { new: true },
  );
  if (!claimed) return { skipped: true, reason: 'record-no-longer-scheduled' };

  try {
    const { transporter, ethereal } = await getMailer();
    const info = await transporter.sendMail({
      from: env.emailFrom,
      to: claimed.to,
      subject: claimed.subject,
      text: claimed.bodyText,
      html: claimed.bodyHtml,
    });
    await Email.updateOne({ _id: claimed._id, status: 'sending' }, {
      $set: { status: 'sent', sentAt: new Date(), previewUrl: ethereal ? nodemailer.getTestMessageUrl(info) : null },
      $unset: { lastError: 1 },
    });
    logger.info({ emailId: claimed.id, messageId: info.messageId }, 'Scheduled email sent');
    return { messageId: info.messageId };
  } catch (error) {
    const finalAttempt = job.attemptsMade + 1 >= (job.opts.attempts ?? env.maxAttempts);
    await Email.updateOne({ _id: claimed._id, status: 'sending' }, {
      $set: {
        status: finalAttempt ? 'failed' : 'scheduled',
        ...(finalAttempt ? { failedAt: new Date() } : {}),
        lastError: String(error.message ?? error).slice(0, 2000),
      },
    });
    logger.error({ err: error, emailId: claimed.id, finalAttempt }, 'Email delivery attempt failed');
    throw error;
  }
}, {
  connection: redisConnection,
  concurrency: env.workerConcurrency,
  limiter: { max: env.sendMaxPerMinute, duration: 60000 },
});

worker.on('completed', (job) => logger.debug({ jobId: job.id }, 'Email job completed'));
worker.on('failed', (job, error) => logger.error({ jobId: job?.id, err: error }, 'Queue job failed'));
worker.on('error', (error) => logger.error({ err: error }, 'Worker error'));

const reconcileTimer = setInterval(() => {
  reconcileScheduledEmails().catch((error) => logger.error({ err: error }, 'Queue reconciliation failed'));
}, env.reconcileIntervalMs);
reconcileTimer.unref();

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down email worker');
  clearInterval(reconcileTimer);
  await Promise.allSettled([worker.close(), emailQueue.close(), redisConnection.quit(), mongoose.disconnect()]);
  process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
