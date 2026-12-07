import { describe, expect, it } from 'vitest';
import { api, authed, setupBusiness } from '../helpers.js';

const importCsv = (token, csv) => authed(api.post('/api/customers/import'), token).send({ csv });

describe('customer import', () => {
  it('imports customers from CSV', async () => {
    const { token } = await setupBusiness();
    const res = await importCsv(
      token,
      [
        'name,phone,totalSpent,orderCount,lastOrderAt',
        'Asha,9000000001,4500,6,2026-12-01',
        'Ravi,9000000002,120,1,2026-12-05',
      ].join('\n')
    );
    expect(res.status).toBe(201);
    expect(res.body.data.imported).toBe(2);
    expect(res.body.data.skipped).toBe(0);
    expect(res.body.data.total).toBe(2);
  });

  it('imports a JSON array', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/customers/import'), token).send([
      { name: 'Asha', totalSpent: 100, orderCount: 2 },
      { name: 'Ravi', totalSpent: 50, orderCount: 1 },
    ]);
    expect(res.body.data.imported).toBe(2);
  });

  it('skips rows without a name', async () => {
    const { token } = await setupBusiness();
    const res = await importCsv(token, 'name,phone\n,9000000001\nAsha,9000000002');
    expect(res.body.data.imported).toBe(1);
    expect(res.body.data.skipped).toBe(1);
  });

  it('clamps hostile numbers to safe values', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/customers/import'), token).send([
      { name: 'Bad', totalSpent: -500, orderCount: 'abc' },
    ]);
    expect(res.body.data.imported).toBe(1);
    const list = await authed(api.get('/api/customers'), token);
    expect(list.body.data[0].totalSpent).toBe(0);
    expect(list.body.data[0].orderCount).toBe(1);
  });

  it('returns an empty import when nothing is supplied', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/customers/import'), token).send({});
    expect(res.body.data.imported).toBe(0);
  });

  it('cannot import into another business', async () => {
    const owner = await setupBusiness();
    await importCsv(owner.token, 'name\nAsha');
    const stranger = await setupBusiness();
    const list = await authed(api.get('/api/customers'), stranger.token);
    expect(list.body.data).toHaveLength(0);
  });
});

describe('customer list pagination', () => {
  it('returns the total count and paging headers', async () => {
    const { token } = await setupBusiness();
    await authed(api.post('/api/customers/import'), token).send([
      { name: 'A', totalSpent: 100 },
      { name: 'B', totalSpent: 200 },
      { name: 'C', totalSpent: 300 },
    ]);

    const page = await authed(api.get('/api/customers?limit=2&offset=0'), token);
    expect(page.status).toBe(200);
    expect(page.body.data).toHaveLength(2);
    expect(page.headers['x-total-count']).toBe('3');
    expect(page.headers['x-page-limit']).toBe('2');

    const second = await authed(api.get('/api/customers?limit=2&offset=2'), token);
    expect(second.body.data).toHaveLength(1);
    expect(second.headers['x-page-offset']).toBe('2');
  });

  it('ignores a hostile limit instead of scanning everything', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.get('/api/customers?limit=99999'), token);
    expect(res.status).toBe(200);
    expect(res.headers['x-page-limit']).toBe('500');
  });
});

describe('segments', () => {
  it('tags customers and returns totals that add up', async () => {
    const { token } = await setupBusiness();
    await authed(api.post('/api/customers/import'), token).send([
      { name: 'A', totalSpent: 9000, orderCount: 10 },
      { name: 'B', totalSpent: 4000, orderCount: 6 },
      { name: 'C', totalSpent: 200, orderCount: 1 },
    ]);

    const list = await authed(api.get('/api/customers'), token);
    expect(list.body.data).toHaveLength(3);
    for (const customer of list.body.data) expect(customer.segmentTag).toBeTruthy();

    const res = await authed(api.get('/api/customers/segments'), token);
    expect(res.body.data.total).toBe(3);
    const counted = res.body.data.segments.reduce((sum, row) => sum + row.count, 0);
    expect(counted).toBe(3);
  });
});
