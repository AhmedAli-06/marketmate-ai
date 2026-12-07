import { describe, expect, it } from 'vitest';
import { calculate } from '../../src/services/analytics.service.js';

const row = (overrides = {}) => ({
  date: '2026-12-01',
  impressions: 0,
  reach: 0,
  clicks: 0,
  conversions: 0,
  revenue: 0,
  spend: 0,
  ...overrides,
});

describe('calculate', () => {
  it('sums every counter', () => {
    const totals = calculate([row({ impressions: 100, clicks: 5 }), row({ impressions: 100, clicks: 5 })]);
    expect(totals.impressions).toBe(200);
    expect(totals.clicks).toBe(10);
  });

  it('computes CTR as clicks over impressions', () => {
    expect(calculate([row({ impressions: 1000, clicks: 25 })]).ctr).toBe(0.025);
  });

  it('computes conversion rate as conversions over clicks', () => {
    expect(calculate([row({ clicks: 40, conversions: 4 })]).conversionRate).toBe(0.1);
  });

  it('computes ROI from revenue and spend', () => {
    expect(calculate([row({ revenue: 300, spend: 100 })]).roi).toBe(2);
  });

  it('computes CAC per conversion', () => {
    expect(calculate([row({ spend: 200, conversions: 4 })]).cac).toBe(50);
  });

  it('returns zeros instead of NaN for empty data', () => {
    const totals = calculate([]);
    expect(totals.ctr).toBe(0);
    expect(totals.conversionRate).toBe(0);
    expect(totals.roi).toBe(0);
    expect(totals.cac).toBe(0);
  });

  it('never divides by zero when spend is zero', () => {
    const totals = calculate([row({ revenue: 500, spend: 0, conversions: 0 })]);
    expect(totals.roi).toBe(0);
    expect(totals.cac).toBe(0);
  });

  it('counts distinct metric days', () => {
    const totals = calculate([row({ date: '2026-12-01' }), row({ date: '2026-12-01' }), row({ date: '2026-12-02' })]);
    expect(totals.metricDays).toBe(2);
  });
});
