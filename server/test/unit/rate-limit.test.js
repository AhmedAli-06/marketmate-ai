import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createRateLimiter } from '../../src/middleware/rate-limit.js';

function buildApp(limit) {
  const app = express();
  app.use(createRateLimiter({ windowMs: 60000, limit, message: 'Too many requests from the test.' }));
  app.get('/ping', (req, res) => res.json({ ok: true }));
  return app;
}

describe('createRateLimiter', () => {
  it('allows requests under the limit', async () => {
    const app = buildApp(3);
    const first = await request(app).get('/ping');
    expect(first.status).toBe(200);
    expect(first.headers.ratelimit).toBeTruthy();
  });

  it('returns 429 with a JSON error once the limit is exceeded', async () => {
    const app = buildApp(2);
    await request(app).get('/ping');
    await request(app).get('/ping');
    const blocked = await request(app).get('/ping');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ ok: false, error: 'Too many requests from the test.' });
  });
});
