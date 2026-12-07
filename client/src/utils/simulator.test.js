import { describe, expect, it } from 'vitest';
import { breakEvenUnits, simulateOffer } from './simulator.js';

const base = { price: 100, cost: 40, discountPercent: 10, baseUnits: 100, extraCustomers: 30, adSpend: 500 };

describe('simulateOffer', () => {
  it('applies the discount to the selling price', () => {
    expect(simulateOffer(base).offerPrice).toBeCloseTo(90);
  });

  it('computes profit with the documented formula', () => {
    // (90 - 40) * 130 - 500 = 6000
    expect(simulateOffer(base).profit).toBeCloseTo(6000);
  });

  it('computes the baseline profit without the offer', () => {
    // (100 - 40) * 100 = 6000
    expect(simulateOffer(base).baselineProfit).toBeCloseTo(6000);
  });

  it('computes revenue from the discounted price', () => {
    expect(simulateOffer(base).revenue).toBeCloseTo(90 * 130);
  });

  it('reports the margin percentage after the discount', () => {
    expect(simulateOffer(base).marginPercent).toBeCloseTo(50);
  });

  it('estimates cost as 40% of price when it is missing', () => {
    const result = simulateOffer({ ...base, cost: null });
    expect(result.costEstimated).toBe(true);
    expect(result.unitCost).toBeCloseTo(40);
  });

  it('flags a losing offer', () => {
    const result = simulateOffer({
      price: 100,
      cost: 90,
      discountPercent: 50,
      baseUnits: 10,
      extraCustomers: 0,
      adSpend: 500,
    });
    expect(result.profit).toBeLessThan(0);
    expect(result.healthy).toBe(false);
  });

  it('flags a healthy offer', () => {
    expect(simulateOffer(base).healthy).toBe(true);
  });

  it('returns null break-even when the offer margin is zero or negative', () => {
    expect(simulateOffer({ price: 100, cost: 100, discountPercent: 20 }).breakEvenExtra).toBeNull();
  });

  it('tells how many extra orders cover the spend', () => {
    const result = simulateOffer({
      price: 100,
      cost: 40,
      discountPercent: 10,
      baseUnits: 100,
      extraCustomers: 0,
      adSpend: 500,
    });
    // (6000 + 500) / 50 - 100 = 30
    expect(result.breakEvenExtra).toBe(30);
    expect(breakEvenUnits({ price: 100, cost: 40, discountPercent: 10, baseUnits: 100, adSpend: 500 })).toBe(30);
  });

  it('never produces NaN for empty input', () => {
    const result = simulateOffer({});
    expect(result.profit).toBe(0);
    expect(result.marginPercent).toBe(0);
    expect(Number.isNaN(result.revenue)).toBe(false);
  });

  it('clamps the discount to 0-100', () => {
    expect(simulateOffer({ price: 100, cost: 10, discountPercent: -20 }).offerPrice).toBe(100);
    expect(simulateOffer({ price: 100, cost: 10, discountPercent: 400 }).offerPrice).toBe(0);
  });

  it('builds a chart series that starts at today and rises with extra orders', () => {
    const { chart } = simulateOffer(base);
    expect(chart.length).toBeGreaterThan(10);
    expect(chart[0].extra).toBe(0);
    expect(chart.at(-1).profit).toBeGreaterThan(chart[0].profit);
  });

  it('exposes the delta against the baseline', () => {
    expect(simulateOffer(base).delta).toBeCloseTo(0);
  });
});
