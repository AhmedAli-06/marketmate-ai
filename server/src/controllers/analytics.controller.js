import { asyncHandler } from '../utils/async-handler.js';
import { ok } from '../utils/http.js';
import { requireBusiness } from '../services/business.service.js';
import { overview, timeseries } from '../services/analytics.service.js';

const filters = (query) => ({
  from: typeof query.from === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(query.from) ? query.from : undefined,
  to: typeof query.to === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(query.to) ? query.to : undefined,
  campaignId: typeof query.campaignId === 'string' && query.campaignId ? query.campaignId : undefined,
});

export const getOverview = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, overview(business.id, filters(req.query)));
});

export const getTimeseries = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, { series: timeseries(business.id, filters(req.query)) });
});
