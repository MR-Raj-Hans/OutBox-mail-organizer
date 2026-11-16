import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    const error = new Error('Please sign in to continue');
    error.statusCode = 401;
    error.code = 'UNAUTHENTICATED';
    throw error;
  }
  let payload;
  try { payload = jwt.verify(token, env.jwtSecret); }
  catch {
    const error = new Error('Your session is invalid or expired');
    error.statusCode = 401;
    error.code = 'INVALID_TOKEN';
    throw error;
  }
  const user = await User.findById(payload.sub).select('_id name email location');
  if (!user) {
    const error = new Error('Account no longer exists');
    error.statusCode = 401;
    throw error;
  }
  req.user = user;
  next();
});
