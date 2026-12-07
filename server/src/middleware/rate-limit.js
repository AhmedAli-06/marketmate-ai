import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

/**
 * Builds a limiter with a consistent JSON error envelope.
 * Exported so tests can create small, isolated limiters without touching the app.
 */
export function createRateLimiter({ windowMs, limit, message, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler: (req, res) => res.status(429).json({ ok: false, error: message }),
  });
}

/** Broad protection against floods and scraping. */
export const globalLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  limit: config.rateLimit.global,
  message: 'Too many requests. Please slow down and try again in a minute.',
});

/** Strict limit on credential endpoints to blunt password guessing. */
export const authLimiter = createRateLimiter({
  windowMs: config.rateLimit.authWindowMs,
  limit: config.rateLimit.auth,
  message: 'Too many sign-in attempts. Please wait a few minutes and try again.',
});

/** AI calls are expensive; cap them per minute per client. */
export const aiLimiter = createRateLimiter({
  windowMs: config.rateLimit.aiWindowMs,
  limit: config.rateLimit.ai,
  message: 'Too many AI requests. Wait a minute and try again.',
});
