import { ZodError } from 'zod';
import { config } from '../config/env.js';

export function notFound(req, res) {
  res.status(404).json({ ok: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
}

/**
 * Single place that turns errors into a stable `{ ok, error }` envelope.
 * Internal messages and stack traces never reach the client in production.
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ZodError) {
    const first = err.issues[0];
    const field = first?.path?.length ? `${first.path.join('.')}: ` : '';
    return res.status(400).json({ ok: false, error: first ? `${field}${first.message}` : 'Invalid input.' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, error: 'Request body is not valid JSON.' });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: 'Request body is too large.' });
  }

  const status = Number(err.status) || 500;
  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl} -> ${err.message}`);
    const safeMessage = config.isProduction
      ? 'Something went wrong. Please try again.'
      : err.message || 'Something went wrong.';
    return res.status(500).json({ ok: false, error: safeMessage });
  }

  return res.status(status).json({ ok: false, error: err.message || 'Something went wrong.' });
}
