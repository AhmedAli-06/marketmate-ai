import { describe, expect, it } from 'vitest';
import { api, PASSWORD, registerUser, uniqueEmail } from '../helpers.js';

describe('POST /api/auth/register', () => {
  it('creates an account and returns a token', async () => {
    const res = await api.post('/api/auth/register').send({ name: 'Asha', email: uniqueEmail(), password: PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(typeof res.body.data.token).toBe('string');
    expect(res.body.data.user.name).toBe('Asha');
  });

  it('never returns the password hash', async () => {
    const email = uniqueEmail();
    const res = await api.post('/api/auth/register').send({ name: 'Asha', email, password: PASSWORD });
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    expect(res.body.data.user).not.toHaveProperty('passwordHash');
  });

  it('normalises the email to lower case', async () => {
    const email = uniqueEmail('Mixed').replace(/^([a-z]+)/, (m) => m.toUpperCase());
    const res = await api
      .post('/api/auth/register')
      .send({ name: 'Asha', email: email.toUpperCase(), password: PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body.data.user.email).toBe(email.toLowerCase());
  });

  it('rejects a duplicate email with 409', async () => {
    const email = uniqueEmail();
    await api.post('/api/auth/register').send({ name: 'Asha', email, password: PASSWORD });
    const res = await api.post('/api/auth/register').send({ name: 'Asha Again', email, password: PASSWORD });
    expect(res.status).toBe(409);
    expect(res.body.ok).toBe(false);
  });

  it('rejects a weak password with 400', async () => {
    const res = await api.post('/api/auth/register').send({ name: 'Asha', email: uniqueEmail(), password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/password/i);
  });

  it('rejects a malformed email with 400', async () => {
    const res = await api.post('/api/auth/register').send({ name: 'Asha', email: 'not-an-email', password: PASSWORD });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('returns a token for valid credentials', async () => {
    const { email } = await registerUser();
    const res = await api.post('/api/auth/login').send({ email, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
  });

  it('is case-insensitive on the email', async () => {
    const { email } = await registerUser();
    const res = await api.post('/api/auth/login').send({ email: email.toUpperCase(), password: PASSWORD });
    expect(res.status).toBe(200);
  });

  it('rejects a wrong password with 401', async () => {
    const { email } = await registerUser();
    const res = await api.post('/api/auth/login').send({ email, password: 'WrongPass1' });
    expect(res.status).toBe(401);
  });

  it('gives the same message for unknown emails (no user enumeration)', async () => {
    const { email } = await registerUser();
    const wrongPassword = await api.post('/api/auth/login').send({ email, password: 'WrongPass1' });
    const unknownUser = await api.post('/api/auth/login').send({ email: uniqueEmail(), password: PASSWORD });
    expect(unknownUser.status).toBe(401);
    expect(unknownUser.body.error).toBe(wrongPassword.body.error);
  });
});

describe('GET /api/auth/me', () => {
  it('returns the signed-in user', async () => {
    const { token, user } = await registerUser();
    const res = await api.get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.id).toBe(user.id);
    expect(res.body.data.business).toBeNull();
  });

  it('rejects a missing token with 401', async () => {
    const res = await api.get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('rejects a malformed token with 401', async () => {
    const res = await api.get('/api/auth/me').set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });

  it('rejects a token signed with the wrong secret', async () => {
    const jwt = await import('jsonwebtoken');
    const forged = jwt.default.sign({ sub: 'someone' }, 'attacker-secret', { expiresIn: '1h' });
    const res = await api.get('/api/auth/me').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('rejects an unsigned (alg: none) token', async () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const body = Buffer.from(JSON.stringify({ sub: 'someone' })).toString('base64url');
    const res = await api.get('/api/auth/me').set('Authorization', `Bearer ${header}.${body}.`);
    expect(res.status).toBe(401);
  });
});

describe('service routes', () => {
  it('exposes a health check', async () => {
    const res = await api.get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('healthy');
  });

  it('returns a JSON error for unknown routes without leaking internals', async () => {
    const res = await api.get('/api/nope');
    expect([401, 404]).toContain(res.status);
    expect(res.body.ok).toBe(false);
    expect(JSON.stringify(res.body)).not.toMatch(/ at |node_modules/);
  });
});
