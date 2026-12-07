import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from '../../src/utils/schemas.js';
import { businessSchema } from '../../src/controllers/business.controller.js';
import { productSchema } from '../../src/controllers/product.controller.js';
import { metricSchema } from '../../src/controllers/metric.controller.js';
import { campaignSchema } from '../../src/controllers/campaign.controller.js';

describe('registerSchema', () => {
  it('accepts a valid signup', () => {
    expect(registerSchema.safeParse({ name: 'Asha', email: 'a@b.co', password: 'secret1' }).success).toBe(true);
  });

  it('rejects a short name', () => {
    expect(registerSchema.safeParse({ name: 'A', email: 'a@b.co', password: 'secret1' }).success).toBe(false);
  });

  it('rejects an invalid email', () => {
    expect(registerSchema.safeParse({ name: 'Asha', email: 'nope', password: 'secret1' }).success).toBe(false);
  });

  it('rejects a short password', () => {
    expect(registerSchema.safeParse({ name: 'Asha', email: 'a@b.co', password: '123' }).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('requires a password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false);
  });
});

describe('businessSchema', () => {
  const base = { name: 'Cafe', type: 'café' };

  it('applies sensible defaults', () => {
    const parsed = businessSchema.parse(base);
    expect(parsed.tone).toBe('friendly');
    expect(parsed.brandColor).toBe('#FF5A1F');
    expect(parsed.platforms).toEqual(['instagram']);
  });

  it('rejects an unknown business type', () => {
    expect(businessSchema.safeParse({ name: 'Cafe', type: 'spaceship' }).success).toBe(false);
  });

  it('rejects a malformed brand colour', () => {
    expect(businessSchema.safeParse({ ...base, brandColor: 'orange' }).success).toBe(false);
  });

  it('coerces the monthly budget to a number', () => {
    expect(businessSchema.parse({ ...base, monthlyBudget: '2500' }).monthlyBudget).toBe(2500);
  });

  it('rejects a negative budget', () => {
    expect(businessSchema.safeParse({ ...base, monthlyBudget: -5 }).success).toBe(false);
  });
});

describe('productSchema', () => {
  it('requires a name and a price', () => {
    expect(productSchema.safeParse({ name: 'Latte', price: 90 }).success).toBe(true);
    expect(productSchema.safeParse({ price: 90 }).success).toBe(false);
    expect(productSchema.safeParse({ name: 'Latte' }).success).toBe(false);
  });

  it('rejects a negative price or cost', () => {
    expect(productSchema.safeParse({ name: 'Latte', price: -1 }).success).toBe(false);
    expect(productSchema.safeParse({ name: 'Latte', price: 10, cost: -1 }).success).toBe(false);
  });
});

describe('metricSchema', () => {
  const base = { campaignId: 'c1', date: '2026-12-07' };

  it('accepts an ISO date', () => {
    expect(metricSchema.safeParse(base).success).toBe(true);
  });

  it('rejects a free-form date', () => {
    expect(metricSchema.safeParse({ ...base, date: '07/12/2026' }).success).toBe(false);
  });

  it('rejects negative counters', () => {
    expect(metricSchema.safeParse({ ...base, clicks: -3 }).success).toBe(false);
  });

  it('rejects fractional click counts', () => {
    expect(metricSchema.safeParse({ ...base, clicks: 1.5 }).success).toBe(false);
  });
});

describe('campaignSchema', () => {
  it('defaults to a draft sales campaign', () => {
    const parsed = campaignSchema.parse({ title: 'Monsoon push' });
    expect(parsed.status).toBe('draft');
    expect(parsed.goal).toBe('sales');
    expect(parsed.budget).toBe(0);
  });

  it('rejects an unknown status', () => {
    expect(campaignSchema.safeParse({ title: 'Push', status: 'zombie' }).success).toBe(false);
  });
});
