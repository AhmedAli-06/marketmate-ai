import { describe, expect, it } from 'vitest';
import { api, authed, createProduct, registerUser, setupBusiness, BUSINESS_PAYLOAD } from '../helpers.js';

describe('business profile', () => {
  it('returns null before a profile exists', async () => {
    const { token } = await registerUser();
    const res = await authed(api.get('/api/business'), token);
    expect(res.status).toBe(200);
    expect(res.body.data).toBeNull();
  });

  it('creates a profile and keeps the same id on update', async () => {
    const { token } = await registerUser();
    const created = await authed(api.put('/api/business'), token).send(BUSINESS_PAYLOAD);
    expect(created.status).toBe(200);

    const updated = await authed(api.put('/api/business'), token).send({ ...BUSINESS_PAYLOAD, name: 'Renamed Cafe' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.id).toBe(created.body.data.id);
    expect(updated.body.data.name).toBe('Renamed Cafe');
  });

  it('round-trips platform arrays', async () => {
    const { business } = await setupBusiness({ platforms: ['instagram', 'facebook'] });
    expect(business.platforms).toEqual(['instagram', 'facebook']);
  });

  it('validates the brand colour', async () => {
    const { token } = await registerUser();
    const res = await authed(api.put('/api/business'), token).send({ ...BUSINESS_PAYLOAD, brandColor: 'red' });
    expect(res.status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await api.get('/api/business');
    expect(res.status).toBe(401);
  });
});

describe('products', () => {
  it('requires a business profile first', async () => {
    const { token } = await registerUser();
    const res = await authed(api.get('/api/products'), token);
    expect(res.status).toBe(400);
  });

  it('creates, lists, updates and deletes a product', async () => {
    const { token } = await setupBusiness();
    const product = await createProduct(token, { name: 'Masala Chai' });
    expect(product.name).toBe('Masala Chai');

    const listed = await authed(api.get('/api/products'), token);
    expect(listed.body.data).toHaveLength(1);

    const updated = await authed(api.put(`/api/products/${product.id}`), token).send({ price: 150 });
    expect(updated.body.data.price).toBe(150);

    const removed = await authed(api.delete(`/api/products/${product.id}`), token);
    expect(removed.status).toBe(200);

    const after = await authed(api.get('/api/products'), token);
    expect(after.body.data).toHaveLength(0);
  });

  it('rejects a negative price', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/products'), token).send({ name: 'Latte', price: -10 });
    expect(res.status).toBe(400);
  });

  it('rejects an unknown product id with 404', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.put('/api/products/does-not-exist'), token).send({ price: 10 });
    expect(res.status).toBe(404);
  });

  it('does not let another business read or change a product', async () => {
    const owner = await setupBusiness();
    const product = await createProduct(owner.token);
    const stranger = await setupBusiness();

    const update = await authed(api.put(`/api/products/${product.id}`), stranger.token).send({ price: 1 });
    expect(update.status).toBe(404);

    const remove = await authed(api.delete(`/api/products/${product.id}`), stranger.token);
    expect(remove.status).toBe(404);

    const stillThere = await authed(api.get('/api/products'), owner.token);
    expect(stillThere.body.data).toHaveLength(1);
    expect(stillThere.body.data[0].price).toBe(120);
  });
});
