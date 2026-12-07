import { asyncHandler } from '../utils/async-handler.js';
import { ok } from '../utils/http.js';
import { requireBusiness } from '../services/business.service.js';
import { overview, timeseries } from '../services/analytics.service.js';
import { cacheKey, resultCache } from '../utils/cache.js';

const filters = (query) => ({
  from: typeof query.from === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(query.from) ? query.from : undefined,
  to: typeof query.to === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(query.to) ? query.to : undefined,
  campaignId: typeof query.campaignId === 'string' && query.campaignId ? query.campaignId : undefined,
});

export const getOverview = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const params = filters(req.query);
  const key = cacheKey(business.id, 'analytics-overview', params.from, params.to, params.campaignId);
  const cached = resultCache.get(key);
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return ok(res, cached);
  }
  const payload = overview(business.id, params);
  resultCache.set(key, payload);
  res.setHeader('X-Cache', 'MISS');
  return ok(res, payload);
});

export const getTimeseries = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, { series: timeseries(business.id, filters(req.query)) });
});
