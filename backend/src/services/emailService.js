import mongoose from 'mongoose';
import { Email } from '../models/Email.js';
import { emailQueue } from '../queues/emailQueue.js';
import { env } from '../config/env.js';
import { cleanEmailHtml, htmlToText } from '../utils/emailContent.js';
import { logger } from '../utils/logger.js';

export async function enqueueEmail(email) {
  const delay = Math.max(0, new Date(email.scheduledAt).getTime() - Date.now());
  return emailQueue.add('send-email', { emailId: String(email._id) }, {
    jobId: String(email._id),
    delay,
    attempts: env.maxAttempts,
    backoff: { type: 'exponential', delay: env.retryDelayMs },
  });
}

export async function scheduleEmail(ownerId, values) {
  const scheduledAt = new Date(values.scheduledAt);
  if (!Number.isFinite(scheduledAt.getTime()) || scheduledAt.getTime() <= Date.now()) {
    const error = new Error('Choose a time in the future');
    error.statusCode = 400;
    error.code = 'SCHEDULE_MUST_BE_FUTURE';
    throw error;
  }
  const bodyHtml = cleanEmailHtml(values.bodyHtml);
  const bodyText = htmlToText(bodyHtml);
  if (!bodyText) {
    const error = new Error('Email body cannot be empty');
    error.statusCode = 400;
    error.code = 'EMPTY_EMAIL_BODY';
    throw error;
  }
  const email = await Email.create({
    user: new mongoose.Types.ObjectId(ownerId),
    to: values.to.toLowerCase(),
    subject: values.subject,
    bodyHtml,
    bodyText,
    scheduledAt,
  });
  try {
    await enqueueEmail(email);
  } catch (error) {
    // Keep MongoDB as the source of truth; the worker reconciliation loop will repair Redis.
    logger.error({ err: error, emailId: email.id }, 'Queue enqueue failed; reconciliation will retry');
  }
  return email;
}

export async function reconcileScheduledEmails() {
  const staleBefore = new Date(Date.now() - env.processingStaleMs);
  const stale = await Email.updateMany({ status: 'sending', updatedAt: { $lt: staleBefore } }, {
    $set: { status: 'scheduled', lastError: 'Recovered after a worker interruption' },
  });
  if (stale.modifiedCount) logger.warn({ count: stale.modifiedCount }, 'Recovered stale email records');

  const records = Email.find({ status: 'scheduled' }).sort({ scheduledAt: 1 }).cursor();
  let repaired = 0;
  for await (const email of records) {
    const job = await emailQueue.getJob(String(email._id));
    if (job) {
      const state = await job.getState();
      if (['waiting', 'delayed', 'active', 'waiting-children', 'paused'].includes(state)) continue;
      await job.remove().catch(() => {});
    }
    await enqueueEmail(email);
    repaired += 1;
  }
  if (repaired) logger.info({ count: repaired }, 'Reconciled scheduled emails into Redis');
  return repaired;
}
