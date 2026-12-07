import { ZodError } from 'zod';

export function notFound(req, res) {
  res.status(404).json({ ok: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ZodError) {
    const first = err.issues[0];
    return res.status(400).json({ ok: false, error: first ? `${first.path.join('.')}: ${first.message}` : 'Invalid input.' });
  }

  const status = err.status || (err.type === 'entity.parse.failed' ? 400 : 500);
  if (status >= 500) console.error('[error]', err.message);
  return res.status(status).json({ ok: false, error: err.message || 'Something went wrong.' });
}
