import { asyncHandler } from '../utils/async-handler.js';
import { ok } from '../utils/http.js';
import { requireBusiness } from '../services/business.service.js';
import { computeGrowth, todayMove, completeMove } from '../services/growth.service.js';
import { cacheKey, invalidateBusiness, resultCache } from '../utils/cache.js';

export const score = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const key = cacheKey(business.id, 'growth-score');
  const cached = resultCache.get(key);
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return ok(res, cached);
  }
  const payload = { ...computeGrowth(business.id), todayMove: todayMove(business.id) };
  resultCache.set(key, payload);
  res.setHeader('X-Cache', 'MISS');
  return ok(res, payload);
});

export const getMove = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, todayMove(business.id));
});

export const patchMove = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const move = completeMove(business.id, req.params.id);
  // Completing a move changes the score, so the cached copy is stale immediately.
  invalidateBusiness(business.id);
  ok(res, move);
});
