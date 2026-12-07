import { describe, expect, it } from 'vitest';
import { api, authed, createCampaign, createMetric, createProduct, setupBusiness } from '../helpers.js';

describe('campaigns', () => {
  it('creates a campaign with defaults', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    expect(campaign.title).toBe('Monsoon Combo Push');
    expect(campaign.status).toBe('active');
  });

  it('keeps only products the business owns', async () => {
    const { token } = await setupBusiness();
    const mine = await createProduct(token);
    const other = await setupBusiness();
    const theirs = await createProduct(other.token, { name: 'Smoothie' });

    const campaign = await createCampaign(token, { productIds: [mine.id, theirs.id] });
    expect(campaign.productIds).toEqual([mine.id]);
  });

  it('returns campaign detail with metrics and reports arrays', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    await createMetric(token, campaign.id);

    const res = await authed(api.get(`/api/campaigns/${campaign.id}`), token);
    expect(res.status).toBe(200);
    expect(res.body.data.campaign.id).toBe(campaign.id);
    expect(Array.isArray(res.body.data.metrics)).toBe(true);
    expect(res.body.data.metrics).toHaveLength(1);
    expect(res.body.data.reports).toEqual([]);
  });

  it('updates a campaign', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    const res = await authed(api.put(`/api/campaigns/${campaign.id}`), token).send({ status: 'completed' });
    expect(res.body.data.status).toBe('completed');
  });

  it('validates the title', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.post('/api/campaigns'), token).send({ title: 'x' });
    expect(res.status).toBe(400);
  });

  it('cascades metrics and reports when a campaign is deleted', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    await createMetric(token, campaign.id);

    const removed = await authed(api.delete(`/api/campaigns/${campaign.id}`), token);
    expect(removed.status).toBe(200);

    const list = await authed(api.get('/api/campaigns'), token);
    expect(list.body.data).toHaveLength(0);

    const metrics = await authed(api.get(`/api/metrics?campaignId=${campaign.id}`), token);
    expect(metrics.body.data).toHaveLength(0);
  });

  it("hides another business's campaign", async () => {
    const owner = await setupBusiness();
    const campaign = await createCampaign(owner.token);
    const stranger = await setupBusiness();
    const res = await authed(api.get(`/api/campaigns/${campaign.id}`), stranger.token);
    expect(res.status).toBe(404);
  });
});

describe('metrics', () => {
  it('rejects metrics for a campaign the business does not own', async () => {
    const owner = await setupBusiness();
    const campaign = await createCampaign(owner.token);
    const stranger = await setupBusiness();
    const res = await authed(api.post('/api/metrics'), stranger.token).send({
      campaignId: campaign.id,
      date: '2026-12-01',
      impressions: 10,
    });
    expect(res.status).toBe(404);
  });

  it('rejects an invalid date format', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    const res = await authed(api.post('/api/metrics'), token).send({ campaignId: campaign.id, date: '01-12-2026' });
    expect(res.status).toBe(400);
  });

  it('filters the metric list by campaign', async () => {
    const { token } = await setupBusiness();
    const first = await createCampaign(token, { title: 'First' });
    const second = await createCampaign(token, { title: 'Second' });
    await createMetric(token, first.id);
    await createMetric(token, second.id, { date: '2026-12-02' });

    const res = await authed(api.get(`/api/metrics?campaignId=${first.id}`), token);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].campaignId).toBe(first.id);
  });
});

describe('analytics', () => {
  it('summarises totals for the business', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    await createMetric(token, campaign.id, { impressions: 1000, clicks: 20, conversions: 2, revenue: 500, spend: 100 });

    const res = await authed(api.get('/api/analytics/overview'), token);
    expect(res.status).toBe(200);
    expect(res.body.data.totals.impressions).toBe(1000);
    expect(res.body.data.totals.ctr).toBe(0.02);
    expect(res.body.data.perCampaign).toHaveLength(1);
    expect(res.body.data.campaignCount).toBe(1);
  });

  it('returns a date-ascending timeseries', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    await createMetric(token, campaign.id, { date: '2026-12-03' });
    await createMetric(token, campaign.id, { date: '2026-12-01' });

    const res = await authed(api.get('/api/analytics/timeseries'), token);
    const dates = res.body.data.series.map((row) => row.date);
    expect(dates).toEqual([...dates].sort());
    expect(dates).toEqual(['2026-12-01', '2026-12-03']);
  });

  it('filters by from/to dates', async () => {
    const { token } = await setupBusiness();
    const campaign = await createCampaign(token);
    await createMetric(token, campaign.id, { date: '2026-12-01' });
    await createMetric(token, campaign.id, { date: '2026-12-20' });

    const res = await authed(api.get('/api/analytics/overview?from=2026-12-10&to=2026-12-31'), token);
    expect(res.body.data.totals.metricDays).toBe(1);
  });

  it('ignores malformed date filters', async () => {
    const { token } = await setupBusiness();
    const res = await authed(api.get('/api/analytics/overview?from=not-a-date'), token);
    expect(res.status).toBe(200);
  });
});
