import { describe, expect, it } from 'vitest';
import { api, authed, createCampaign, createMetric, createProduct, setupBusiness } from '../helpers.js';

const aiBody = (overrides = {}) => ({
  platform: 'instagram',
  goal: 'awareness',
  tone: 'friendly',
  variants: 2,
  language: 'en',
  ...overrides,
});

describe('POST /api/ai/content', () => {
  it('asks for a product before generating', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/content'), token).send(aiBody());
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/product/i);
  });

  it('returns captions from the deterministic fallback when AI is offline', async () => {
    const { token } = await setupBusiness();
    const product = await createProduct(token, { name: 'Cold Coffee' });
    const res = await authed(api.post('/api/ai/content'), token).send(aiBody({ productIds: [product.id] }));
    expect(res.status).toBe(200);
    expect(res.body.data.posts.length).toBeGreaterThan(0);
    expect(res.body.data.source).toBe('fallback');
    expect(res.body.data.posts[0].caption).toContain('Cold Coffee');
  });

  it('rejects an unknown platform', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/content'), token).send(aiBody({ platform: 'myspace' }));
    expect(res.status).toBe(400);
  });

  it('rejects an absurd variant count', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/content'), token).send(aiBody({ variants: 99 }));
    expect(res.status).toBe(400);
  });
});

describe('POST /api/ai/campaigns', () => {
  it('returns three campaign ideas', async () => {
    const { token } = await setupBusiness();
    await createProduct(token);
    const res = await authed(api.post('/api/ai/campaigns'), token).send({ goal: 'sales', budget: 2000 });
    expect(res.status).toBe(200);
    expect(res.body.data.campaigns).toHaveLength(3);
    expect(res.body.data.campaigns[0].title).toBeTruthy();
  });
});

describe('POST /api/ai/offers', () => {
  it('returns margin-checked offers', async () => {
    const { token } = await setupBusiness();
    const product = await createProduct(token, { price: 200, cost: 60 });
    const res = await authed(api.post('/api/ai/offers'), token).send({ productIds: [product.id], goal: 'sales' });
    expect(res.status).toBe(200);
    expect(res.body.data.offers.length).toBeGreaterThan(0);
  });

  it('requires at least one product id', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/offers'), token).send({ goal: 'sales' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/ai/segments', () => {
  it('asks for a product first', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/segments'), token).send({});
    expect(res.status).toBe(400);
  });

  it('returns three personas', async () => {
    const { token } = await setupBusiness();
    await createProduct(token);
    const res = await authed(api.post('/api/ai/segments'), token).send({});
    expect(res.status).toBe(200);
    expect(res.body.data.segments.length).toBeGreaterThanOrEqual(3);
    for (const segment of res.body.data.segments) {
      expect(segment.name).toBeTruthy();
      expect(segment.description).toBeTruthy();
    }
  });
});

describe('POST /api/ai/improvements', () => {
  it('404s for a campaign the business does not own', async () => {
    const { token } = await setupBusiness();
    const owner = await setupBusiness();
    const campaign = await createCampaign(owner.token);
    const res = await authed(api.post('/api/ai/improvements'), token).send({ campaignId: campaign.id });
    expect(res.status).toBe(404);
  });

  it('stores an improvement report with insights and actions', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    await createMetric(token, campaign.id);
    const res = await authed(api.post('/api/ai/improvements'), token).send({ campaignId: campaign.id });
    expect(res.status).toBe(201);
    expect(Array.isArray(res.body.data.insights)).toBe(true);
    expect(Array.isArray(res.body.data.actions)).toBe(true);
  });
});

describe('POST /api/ai/voice-brief', () => {
  it('turns a spoken brief into planner fields', async () => {
    const { token } = await setupBusiness();
    const product = await createProduct(token, { name: 'Paneer Sandwich' });
    const res = await authed(api.post('/api/ai/voice-brief'), token).send({
      text: 'Diwali ke liye college students ko combo offer chahiye',
      language: 'hinglish',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.goal).toBeTruthy();
    expect(Array.isArray(res.body.data.productHints)).toBe(true);
    expect(res.body.data.matchedProductIds).toContain(product.id);
  });

  it('rejects an empty transcript', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/voice-brief'), token).send({ text: '' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/ai/weekly-digest', () => {
  it('always returns the four digest blocks', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/weekly-digest'), token).send({});
    expect(res.status).toBe(200);
    for (const key of ['headline', 'worked', 'flopped', 'tryNext']) expect(res.body.data[key]).toBeTruthy();
  });
});

describe('POST /api/ai/coach', () => {
  it('refuses off-topic questions', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/coach'), token).send({ question: 'Who won the cricket world cup?' });
    expect(res.status).toBe(200);
    expect(res.body.data.answer).toMatch(/marketing/i);
  });

  it('answers a marketing question', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/coach'), token).send({ question: 'What should I post tomorrow?' });
    expect(res.body.data.answer.length).toBeGreaterThan(20);
  });

  it('rejects an empty question', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/ai/coach'), token).send({ question: '   ' });
    expect(res.status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await api.post('/api/ai/coach').send({ question: 'hello' });
    expect(res.status).toBe(401);
  });
});
