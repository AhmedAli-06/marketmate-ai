import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../../src/app.js';
import { api, setupBusiness } from '../helpers.js';

describe('security headers', () => {
  it('sets the helmet header set', async () => {
    const res = await api.get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(res.headers['referrer-policy']).toBeDefined();
    expect(res.headers['cross-origin-opener-policy']).toBeDefined();
  });

  it('hides the Express fingerprint', async () => {
    const res = await api.get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('serves a restrictive content security policy', async () => {
    const res = await api.get('/api/health');
    const csp = res.headers['content-security-policy'];
    expect(csp).toBeTruthy();
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
  });

  it('sets a permissions policy', async () => {
    const res = await api.get('/api/health');
    expect(res.headers['permissions-policy']).toContain('camera=()');
  });
});

describe('CORS', () => {
  it('allows the configured origin', async () => {
    const res = await api.get('/api/health').set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('does not echo an unknown origin', async () => {
    const res = await api.get('/api/health').set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('answers a preflight request', async () => {
    const res = await api
      .options('/api/products')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST');
    expect([200, 204]).toContain(res.status);
  });
});

describe('input hardening', () => {
  it('returns 400 for malformed JSON instead of 500', async () => {
    const res = await api.post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('rejects oversized bodies with 413', async () => {
    const huge = { email: 'a@b.co', password: 'x'.repeat(200000) };
    const res = await api.post('/api/auth/login').send(huge);
    expect(res.status).toBe(413);
  });

  it('rejects an array payload where an object is expected', async () => {
    const res = await api.post('/api/auth/login').send([{ email: 'a@b.co', password: 'secret1' }]);
    expect(res.status).toBe(400);
  });

  it('ignores prototype-polluting keys in the body', async () => {
    const { token, business } = await setupBusiness();
    const res = await request(app)
      .put('/api/business')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...business, __proto__: { polluted: true } });
    expect(res.status).toBe(200);
    expect({}.polluted).toBeUndefined();
  });
});

describe('rate limiting', () => {
  it('advertises rate-limit headers on AI routes', async () => {
    const { token } = await setupBusiness();
    const res = await request(app).post('/api/ai/segments').set('Authorization', `Bearer ${token}`).send({});
    const header = res.headers.ratelimit || res.headers['ratelimit-limit'];
    expect(header).toBeDefined();
    expect(String(header)).toMatch(/limit=/);
  });
});
