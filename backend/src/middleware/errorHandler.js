import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } });
}

export function errorHandler(error, req, res, _next) {
  const status = error.statusCode ?? (['ValidationError', 'CastError'].includes(error.name) ? 400 : error.code === 11000 ? 409 : 500);
  if (status >= 500) logger.error({ err: error, path: req.path }, 'Request failed');
  res.status(status).json({
    success: false,
    error: {
      code: error.name === 'CastError' ? 'INVALID_ID' : error.code === 11000 ? 'DUPLICATE_RESOURCE' : error.code ?? (status === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR'),
      message: status === 500
        ? env.nodeEnv === 'development' ? `${error.message || 'Unexpected server error'} Check the API logs for details.` : 'Something went wrong. Please try again.'
        : error.name === 'CastError' ? 'The requested identifier is invalid' : error.code === 11000 ? 'This account already exists' : error.message,
    },
  });
}
