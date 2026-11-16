import mongoose from 'mongoose';

const emailSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  to: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  subject: { type: String, required: true, trim: true, maxlength: 200 },
  bodyHtml: { type: String, required: true, maxlength: 100000 },
  bodyText: { type: String, required: true, maxlength: 100000 },
  scheduledAt: { type: Date, required: true, index: true },
  status: { type: String, enum: ['scheduled', 'sending', 'sent', 'failed', 'cancelled'], default: 'scheduled', index: true },
  sentAt: { type: Date, default: null },
  failedAt: { type: Date, default: null },
  cancelledAt: { type: Date, default: null },
  attempts: { type: Number, default: 0 },
  lastError: { type: String, default: null, maxlength: 2000 },
  previewUrl: { type: String, default: null },
}, { timestamps: true });

emailSchema.index({ user: 1, createdAt: -1 });
emailSchema.index({ user: 1, status: 1, scheduledAt: 1 });
emailSchema.index({ status: 1, scheduledAt: 1 });

export const Email = mongoose.model('Email', emailSchema);
