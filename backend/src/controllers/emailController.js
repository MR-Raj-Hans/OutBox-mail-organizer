import { Email } from '../models/Email.js';
import { emailQueue } from '../queues/emailQueue.js';
import { scheduleEmail } from '../services/emailService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createEmail = asyncHandler(async (req, res) => {
  const email = await scheduleEmail(req.user.id, req.body);
  res.status(201).json({ success: true, data: { email } });
});

export const listEmails = asyncHandler(async (req, res) => {
  const { page, limit, status, search, sort, order } = req.validatedQuery ?? req.query;
  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ to: { $regex: escaped, $options: 'i' } }, { subject: { $regex: escaped, $options: 'i' } }];
  }
  const [items, total] = await Promise.all([
    Email.find(filter).sort({ [sort]: order === 'asc' ? 1 : -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Email.countDocuments(filter),
  ]);
  res.json({ success: true, data: { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
});

export const getEmail = asyncHandler(async (req, res) => {
  const email = await Email.findOne({ _id: req.params.id, user: req.user._id });
  if (!email) return res.status(404).json({ success: false, error: { code: 'EMAIL_NOT_FOUND', message: 'Email not found' } });
  res.json({ success: true, data: { email } });
});

export const cancelEmail = asyncHandler(async (req, res) => {
  const email = await Email.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: 'scheduled' },
    { $set: { status: 'cancelled', cancelledAt: new Date() } },
    { new: true },
  );
  if (!email) {
    const existing = await Email.findOne({ _id: req.params.id, user: req.user._id }).select('status');
    if (!existing) return res.status(404).json({ success: false, error: { code: 'EMAIL_NOT_FOUND', message: 'Email not found' } });
    return res.status(409).json({ success: false, error: { code: 'EMAIL_NOT_CANCELLABLE', message: `This email is ${existing.status} and can no longer be cancelled` } });
  }
  try {
    const job = await emailQueue.getJob(String(email._id));
    if (job) await job.remove();
  } catch {
    // The worker checks the database status before claiming a send, so DB cancellation wins.
  }
  res.json({ success: true, data: { email } });
});
