import { Email } from '../models/Email.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const stats = asyncHandler(async (req, res) => {
  const [counts, recent] = await Promise.all([
    Email.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Email.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(6).select('to subject status scheduledAt sentAt updatedAt'),
  ]);
  const summary = { total: 0, scheduled: 0, sending: 0, sent: 0, failed: 0, cancelled: 0 };
  for (const { _id, count } of counts) { summary[_id] = count; summary.total += count; }
  res.json({ success: true, data: { stats: summary, recent } });
});
