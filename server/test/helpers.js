import request from 'supertest';
import { app } from '../src/app.js';

/** Supertest agent bound to the Express app (no listening socket needed). */
export const api = request(app);

export const PASSWORD = 'Secret123!';

let sequence = 0;

/** Unique email per call so tests never collide in the shared test database. */
export function uniqueEmail(prefix = 'owner') {
  sequence += 1;
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}.${Date.now().toString(36)}.${sequence}.${random}@example.com`;
}

/** Attach a bearer token to a Supertest request. */
export const authed = (req, token) => req.set('Authorization', `Bearer ${token}`);

export async function registerUser(overrides = {}) {
  const payload = { name: 'Test Owner', email: uniqueEmail(), password: PASSWORD, ...overrides };
  const res = await api.post('/api/auth/register').send(payload);
  if (res.status !== 201) throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { token: res.body.data.token, user: res.body.data.user, password: payload.password, email: payload.email };
}

export const BUSINESS_PAYLOAD = {
  name: 'Test Cafe',
  type: 'café',
  description: 'Specialty coffee and breakfast.',
  city: 'Pune',
  tone: 'friendly',
  targetAudience: 'College students and office workers',
  platforms: ['instagram', 'whatsapp'],
  brandColor: '#FF5A1F',
  whatsappNumber: '+919000000000',
  monthlyBudget: 5000,
  language: 'en',
};

export async function createBusiness(token, overrides = {}) {
  const res = await authed(api.put('/api/business'), token).send({ ...BUSINESS_PAYLOAD, ...overrides });
  if (res.status !== 200) throw new Error(`business failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.data;
}

export async function createProduct(token, overrides = {}) {
  const res = await authed(api.post('/api/products'), token).send({
    name: 'Cold Coffee',
    category: 'Beverage',
    description: 'Cold brew with milk.',
    price: 120,
    cost: 50,
    isFeatured: true,
    ...overrides,
  });
  if (res.status !== 201) throw new Error(`product failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.data;
}

export async function createCampaign(token, overrides = {}) {
  const res = await authed(api.post('/api/campaigns'), token).send({
    title: 'Monsoon Combo Push',
    goal: 'sales',
    status: 'active',
    budget: 2000,
    channels: ['instagram'],
    segment: 'Loyal',
    ...overrides,
  });
  if (res.status !== 201) throw new Error(`campaign failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.data;
}

export async function createMetric(token, campaignId, overrides = {}) {
  const res = await authed(api.post('/api/metrics'), token).send({
    campaignId,
    date: new Date().toISOString().slice(0, 10),
    impressions: 1000,
    reach: 800,
    clicks: 30,
    conversions: 3,
    revenue: 900,
    spend: 200,
    ...overrides,
  });
  if (res.status !== 201) throw new Error(`metric failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.data;
}

/** Convenience: a fresh user with a business profile, ready for feature tests. */
export async function setupBusiness(overrides = {}) {
  const { token, user } = await registerUser();
  const business = await createBusiness(token, overrides);
  return { token, user, business };
}
