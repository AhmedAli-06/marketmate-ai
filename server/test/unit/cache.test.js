import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cacheKey, createTtlCache, invalidateBusiness, resultCache } from '../../src/utils/cache.js';

describe('createTtlCache', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns a value while it is fresh', () => {
    const cache = createTtlCache({ ttlMs: 1000 });
    cache.set('a', 42);
    expect(cache.get('a')).toBe(42);
  });

  it('expires a value once the ttl passes', () => {
    const cache = createTtlCache({ ttlMs: 1000 });
    cache.set('a', 42);
    vi.advanceTimersByTime(1001);
    expect(cache.get('a')).toBeUndefined();
  });

  it('tracks hits and misses', () => {
    const cache = createTtlCache({ ttlMs: 1000 });
    cache.set('a', 1);
    cache.get('a');
    cache.get('missing');
    expect(cache.metrics).toEqual({ hits: 1, misses: 1 });
  });

  it('does not cache when the ttl is zero', () => {
    const cache = createTtlCache({ ttlMs: 0 });
    cache.set('a', 1);
    expect(cache.get('a')).toBeUndefined();
    expect(cache.size).toBe(0);
  });

  it('evicts the least recently used entry beyond the cap', () => {
    const cache = createTtlCache({ ttlMs: 1000, maxEntries: 2 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a'); // a is now the most recently used
    cache.set('c', 3);
    expect(cache.get('a')).toBe(1);
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('c')).toBe(3);
  });

  it('invalidates every key with a prefix', () => {
    const cache = createTtlCache({ ttlMs: 1000 });
    cache.set('b1|score', 1);
    cache.set('b1|overview', 2);
    cache.set('b2|score', 3);
    cache.invalidate('b1|');
    expect(cache.get('b1|score')).toBeUndefined();
    expect(cache.get('b2|score')).toBe(3);
  });

  it('clears everything on demand', () => {
    const cache = createTtlCache({ ttlMs: 1000 });
    cache.set('a', 1);
    cache.clear();
    expect(cache.size).toBe(0);
    expect(cache.metrics).toEqual({ hits: 0, misses: 0 });
  });

  it('builds stable keys from parts', () => {
    expect(cacheKey('b1', 'overview', '', undefined, 'p1')).toBe('b1|overview|p1');
  });

  it('exposes a shared cache that starts empty under test', () => {
    expect(resultCache.get('never-set')).toBeUndefined();
    invalidateBusiness('missing');
  });
});
