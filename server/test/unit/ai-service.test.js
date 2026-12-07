import { describe, expect, it } from 'vitest';
import { generateContent, generateDigest, generateOneMove, safeParse } from '../../src/services/ai.service.js';
import { BUSINESS_FIXTURE } from '../fixtures.js';

describe('safeParse', () => {
  it('parses plain JSON', () => {
    expect(safeParse('{"a":1}')).toEqual({ a: 1 });
  });

  it('strips a markdown code fence', () => {
    const fenced = ['```json', '{"a":2}', '```'].join('\n');
    expect(safeParse(fenced)).toEqual({ a: 2 });
  });

  it('recovers the JSON object from chatty output', () => {
    expect(safeParse('Sure! Here you go: {"a":3} hope that helps')).toEqual({ a: 3 });
  });

  it('throws on empty output', () => {
    expect(() => safeParse('')).toThrow();
    expect(() => safeParse('   ')).toThrow();
  });

  it('throws when no JSON object is present', () => {
    expect(() => safeParse('no json here')).toThrow();
  });
});

describe('fallback behaviour without an API key', () => {
  const base = { business: BUSINESS_FIXTURE, products: [{ id: 'p1', name: 'Cold Coffee', price: 120, cost: 50 }] };

  it('falls back to deterministic posts', async () => {
    const result = await generateContent({
      ...base,
      platform: 'instagram',
      tone: 'friendly',
      variants: 2,
      language: 'en',
    });
    expect(result.source).toBe('fallback');
    expect(result.posts.length).toBeGreaterThan(0);
    expect(result.posts.length).toBeLessThanOrEqual(2);
    expect(result.posts[0].caption).toBeTruthy();
  });

  it('falls back to a usable one move', async () => {
    const move = await generateOneMove({
      ...base,
      weakest: { key: 'ctr', label: 'Ad CTR', score: 20 },
      event: null,
      score: 40,
    });
    expect(move.source).toBe('fallback');
    expect(move.title).toBeTruthy();
    expect(['content', 'campaign', 'offer', 'poster', 'metrics']).toContain(move.action.type);
  });

  it('falls back to a four-part digest', async () => {
    const digest = await generateDigest({ business: BUSINESS_FIXTURE, numbers: { impressions: 0 }, campaigns: [] });
    expect(digest.source).toBe('fallback');
    for (const key of ['headline', 'worked', 'flopped', 'tryNext']) expect(digest[key]).toBeTruthy();
  });
});
