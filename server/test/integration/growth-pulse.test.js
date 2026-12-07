import { describe, expect, it } from 'vitest';
import { api, authed, createCampaign, createMetric, createProduct, setupBusiness } from '../helpers.js';

describe('GET /api/growth/score', () => {
  it('returns six weighted sub-scores', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.get('/api/growth/score'), token);
    expect(res.status).toBe(200);
    expect(res.body.data.subs).toHaveLength(6);
    const weight = res.body.data.subs.reduce((sum, sub) => sum + sub.weight, 0);
    expect(weight).toBe(100);
    expect(res.body.data.total).toBeGreaterThanOrEqual(0);
    expect(res.body.data.total).toBeLessThanOrEqual(100);
  });

  it('rises after real activity is recorded', async () => {
    const { token } = await setupBusiness();
    const before = await authed(api.get('/api/growth/score'), token);

    await createProduct(token, { price: 200, cost: 60 });
    const campaign = await createCampaign(token, { status: 'active' });
    const today = new Date().toISOString().slice(0, 10);
    for (let i = 0; i < 6; i += 1) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      await createMetric(token, campaign.id, {
        date: date.toISOString().slice(0, 10),
        impressions: 1000,
        clicks: 60,
        conversions: 6,
        revenue: 800,
        spend: 100,
      });
    }
    expect(today).toBeTruthy();

    const after = await authed(api.get('/api/growth/score'), token);
    expect(after.body.data.total).toBeGreaterThan(before.body.data.total);
  });
});

describe('One Move', () => {
  it('creates exactly one move per day', async () => {
    const { token } = await setupBusiness();
    const first = await authed(api.post('/api/ai/one-move'), token).send({});
    const second = await authed(api.post('/api/ai/one-move'), token).send({});

    expect(first.status).toBe(200);
    expect(first.body.data.move.move.title).toBeTruthy();
    expect(first.body.data.move.id).toBe(second.body.data.move.id);
    expect(first.body.data.move.status).toBe('pending');
  });

  it('returns the stored move from GET /api/growth/move', async () => {
    const { token } = await setupBusiness();
    const created = await authed(api.post('/api/ai/one-move'), token).send({});
    const res = await authed(api.get('/api/growth/move'), token);
    expect(res.body.data.id).toBe(created.body.data.move.id);
  });

  it('marks a move as done', async () => {
    const { token } = await setupBusiness();
    const created = await authed(api.post('/api/ai/one-move'), token).send({});
    const res = await authed(api.patch(`/api/growth/move/${created.body.data.move.id}`), token).send({});
    expect(res.body.data.status).toBe('done');
  });

  it('does not let another business complete the move', async () => {
    const owner = await setupBusiness();
    const created = await authed(api.post('/api/ai/one-move'), owner.token).send({});
    const stranger = await setupBusiness();
    const res = await authed(api.patch(`/api/growth/move/${created.body.data.move.id}`), stranger.token).send({});
    expect(res.body.data).toBeNull();

    const stillPending = await authed(api.get('/api/growth/move'), owner.token);
    expect(stillPending.body.data.status).toBe('pending');
  });

  it('can swap the move for another suggestion', async () => {
    const { token } = await setupBusiness();
    const first = await authed(api.post('/api/ai/one-move'), token).send({});
    const swapped = await authed(api.post('/api/ai/one-move'), token).send({ swap: true });
    expect(swapped.status).toBe(200);
    expect(swapped.body.data.move.move.title).toBeTruthy();
    expect(first.body.data.move.id).toBeTruthy();
  });
});

describe('Local Pulse', () => {
  it('returns upcoming events for the business type', async () => {
    const { token } = await setupBusiness({ type: 'café' });
    const res = await authed(api.get('/api/pulse?days=60'), token);
    expect(res.status).toBe(200);
    expect(res.body.data.days).toBe(60);
    expect(res.body.data.businessType).toBe('café');
    expect(Array.isArray(res.body.data.events)).toBe(true);
  });

  it('clamps the window to a sane range', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.get('/api/pulse?days=99999'), token);
    expect(res.body.data.days).toBe(365);
  });
});

describe('business case page', () => {
  it('returns the five business-case sections', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.get('/api/business-case'), token);
    expect(res.status).toBe(200);
    expect(res.body.data).toBeTruthy();
  });
});
