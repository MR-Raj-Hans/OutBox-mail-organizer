import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  location: z.string().trim().max(120).optional().default(''),
  password: z.string().min(8).max(128),
});
const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1) });

function issueToken(user) {
  return jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0].message } });
  const { name, email, location, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ success: false, error: { code: 'EMAIL_IN_USE', message: 'An account with this email already exists' } });
  }
  const user = await User.create({ name, email: normalizedEmail, location, password });
  return res.status(201).json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, location: user.location ?? '' }, token: issueToken(user) } });
});

export const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0].message } });
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(parsed.data.password))) {
    return res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' } });
  }
  return res.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, location: user.location ?? '' }, token: issueToken(user) } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: { id: req.user.id, name: req.user.name, email: req.user.email, location: req.user.location ?? '' } } });
});
