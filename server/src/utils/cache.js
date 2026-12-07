import { config } from '../config/env.js';

/**
 * A tiny LRU + TTL cache. Reads are the hot path here: a dashboard poll asks
 * for the same growth score several times a minute, and recomputing it costs
 * six aggregate queries.
 */
export function createTtlCache({ ttlMs = 20_000, maxEntries = 500 } = {}) {
  const entries = new Map();
  const metrics = { hits: 0, misses: 0 };

  const isFresh = (entry) => entry.expiresAt > Date.now();

  return {
    /** Number of live entries, used by tests and the /api/health detail. */
    get size() {
      return entries.size;
    },
    get metrics() {
      return { ...metrics };
    },
    get(key) {
      const entry = entries.get(key);
      if (!entry) {
        metrics.misses += 1;
        return undefined;
      }
      if (!isFresh(entry)) {
        entries.delete(key);
        metrics.misses += 1;
        return undefined;
      }
      // Refresh recency so the least recently used entry is evicted first.
      entries.delete(key);
      entries.set(key, entry);
      metrics.hits += 1;
      return entry.value;
    },
    set(key, value, ttl = ttlMs) {
      if (ttl <= 0) return value;
      entries.delete(key);
      entries.set(key, { value, expiresAt: Date.now() + ttl });
      while (entries.size > maxEntries) entries.delete(entries.keys().next().value);
      return value;
    },
    delete(key) {
      entries.delete(key);
    },
    /** Drops every key that starts with the prefix (e.g. one business). */
    invalidate(prefix = '') {
      for (const key of entries.keys()) {
        if (key.startsWith(prefix)) entries.delete(key);
      }
    },
    clear() {
      entries.clear();
      metrics.hits = 0;
      metrics.misses = 0;
    },
  };
}

export const resultCache = createTtlCache({ ttlMs: config.cacheTtlMs });
export const cacheKey = (...parts) =>
  parts.filter((part) => part !== undefined && part !== null && part !== '').join('|');
export const invalidateBusiness = (businessId) => resultCache.invalidate(`${businessId}|`);
