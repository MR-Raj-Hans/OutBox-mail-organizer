import { Router } from 'express';
import { cancelEmail, createEmail, getEmail, listEmails } from '../controllers/emailController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { listEmailsSchema, scheduleEmailSchema } from '../validators/email.js';
import { env } from '../config/env.js';
import rateLimit from 'express-rate-limit';

const router = Router();
router.use(requireAuth);
const scheduleLimiter = rateLimit({ windowMs: env.scheduleRateWindowMs, limit: env.scheduleRateMax, standardHeaders: 'draft-7', legacyHeaders: false, message: { success: false, error: { code: 'SCHEDULE_RATE_LIMITED', message: 'Too many emails scheduled. Please try again shortly.' } } });
router.post('/', scheduleLimiter, validate(scheduleEmailSchema), createEmail);
router.get('/', validate(listEmailsSchema, 'query'), listEmails);
router.get('/:id', getEmail);
router.patch('/:id/cancel', cancelEmail);
export default router;
