import { z } from 'zod';

export const scheduleEmailSchema = z.object({
  to: z.string().email().max(254),
  subject: z.string().trim().min(1).max(200),
  bodyHtml: z.string().trim().min(1).max(100000),
  scheduledAt: z.string().datetime({ offset: true }),
});

export const listEmailsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(['scheduled', 'sending', 'sent', 'failed', 'cancelled']).optional(),
  search: z.string().trim().max(200).optional(),
  sort: z.enum(['createdAt', 'scheduledAt', 'subject', 'status', 'to']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});
