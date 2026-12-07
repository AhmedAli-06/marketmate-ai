import { afterAll, describe, expect, it } from 'vitest';
import { campaigns, customers, dailyMoves, metrics, products } from '../../src/models/index.js';
import { computeGrowth, getOrCreateMove, completeMove } from '../../src/services/growth.service.js';
import { BUSINESS_FIXTURE } from '../fixtures.js';

const iso = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
};

const businessId = `growth-${Date.now()}`;

describe('computeGrowth', () => {
  it('returns a zero score for a business with no activity', () => {
    const score = computeGrowth('empty-business');
    expect(score.total).toBe(0);
    expect(score.subs).toHaveLength(6);
    expect(score.weakest.key).toBe('consistency');
  });

  it('keeps every sub-score inside 0-100', () => {
    const score = computeGrowth(businessId);
    for (const sub of score.subs) {
      expect(sub.score).toBeGreaterThanOrEqual(0);
      expect(sub.score).toBeLessThanOrEqual(100);
    }
  });

  it('weights the six sub-scores to exactly 100', () => {
    const score = computeGrowth(businessId);
    const totalWeight = score.subs.reduce((sum, sub) => sum + sub.weight, 0);
    expect(totalWeight).toBe(100);
  });

  it('scores the full weighted formula deterministically', () => {
    const business = `weighted-${Date.now()}`;
    for (let i = 0; i < 12; i += 1) {
      metrics.insert({
        businessId: business,
        campaignId: 'c-1',
        date: iso(-i),
        impressions: i === 0 ? 1000 : 0,
        reach: 0,
        clicks: i === 0 ? 30 : 0,
        conversions: i === 0 ? 3 : 0,
        revenue: 0,
        spend: 0,
      });
    }
    campaigns.insert({ businessId: business, title: 'A', goal: 'sales', status: 'active' });
    campaigns.insert({ businessId: business, title: 'B', goal: 'sales', status: 'active' });
    campaigns.insert({ businessId: business, title: 'C', goal: 'sales', status: 'draft' });
    campaigns.insert({ businessId: business, title: 'D', goal: 'sales', status: 'draft' });
    for (let i = 0; i < 5; i += 1) {
      customers.insert({ businessId: business, name: `C${i}`, orderCount: i < 3 ? 2 : 1, totalSpent: 100 });
    }
    products.insert({ businessId: business, name: 'Latte', price: 100, cost: 50 });

    const score = computeGrowth(business);
    const byKey = Object.fromEntries(score.subs.map((sub) => [sub.key, sub.score]));
    expect(byKey.consistency).toBe(100);
    expect(byKey.activity).toBe(72);
    expect(byKey.ctr).toBe(100);
    expect(byKey.conversion).toBe(100);
    expect(byKey.repeat).toBe(67);
    expect(byKey.margin).toBe(56);
    expect(score.total).toBe(86);
    expect(score.stats.ctr).toBe(0.03);
    expect(score.stats.customers).toBe(5);
    expect(score.stats.activeCampaigns).toBe(2);
  });

  it('names the weakest area for the One Move card', () => {
    const score = computeGrowth(businessId);
    const min = Math.min(...score.subs.map((sub) => sub.score));
    expect(score.weakest.score).toBe(min);
  });

  it('ignores metric rows older than the 14-day window', () => {
    const business = `old-${Date.now()}`;
    metrics.insert({ businessId: business, campaignId: 'c', date: '2020-01-01', impressions: 10, clicks: 1 });
    const score = computeGrowth(business);
    expect(score.subs.find((sub) => sub.key === 'consistency').score).toBe(0);
  });
});

describe('streak and daily move', () => {
  const streakBusiness = `streak-${Date.now()}`;

  afterAll(() => {
    dailyMoves.findMany({ businessId: streakBusiness }).forEach((row) => dailyMoves.remove(row.id));
  });

  it('counts consecutive done moves ending today', () => {
    dailyMoves.insert({ businessId: streakBusiness, date: iso(0), move: { title: 'A' }, status: 'done' });
    dailyMoves.insert({ businessId: streakBusiness, date: iso(-1), move: { title: 'B' }, status: 'done' });
    dailyMoves.insert({ businessId: streakBusiness, date: iso(-3), move: { title: 'C' }, status: 'done' });
    expect(computeGrowth(streakBusiness).streak).toBe(2);
  });

  it('creates one move per day and reuses it', async () => {
    const business = { ...BUSINESS_FIXTURE, id: `mv-${Date.now()}` };
    const first = await getOrCreateMove(business.id, business);
    const second = await getOrCreateMove(business.id, business);
    expect(first.id).toBe(second.id);
    expect(first.status).toBe('pending');
    expect(first.move.title).toBeTruthy();
  });

  it('marks a move done only for its owner', async () => {
    const business = { ...BUSINESS_FIXTURE, id: `own-${Date.now()}` };
    const move = await getOrCreateMove(business.id, business);
    expect(completeMove('someone-else', move.id)).toBeNull();
    expect(completeMove(business.id, move.id).status).toBe('done');
  });
});
