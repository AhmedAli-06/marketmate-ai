import { z } from 'zod';
import { asyncHandler } from '../utils/async-handler.js';
import { ok, created } from '../utils/http.js';
import { metrics } from '../models/index.js';
import { requireBusiness } from '../services/business.service.js';
import { campaignForBusiness } from './campaign.controller.js';

export const metricSchema = z.object({
  campaignId: z.string().min(1, 'Pick a campaign.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2026-12-07.'),
  impressions: z.coerce.number().int().min(0).optional().default(0),
  reach: z.coerce.number().int().min(0).optional().default(0),
  clicks: z.coerce.number().int().min(0).optional().default(0),
  conversions: z.coerce.number().int().min(0).optional().default(0),
  revenue: z.coerce.number().min(0).optional().default(0),
  spend: z.coerce.number().min(0).optional().default(0),
});

export const create = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const campaign = campaignForBusiness(req.body.campaignId, business.id);
  created(res, metrics.insert({ ...req.body, campaignId: campaign.id, businessId: business.id }));
});

export const list = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const where = { businessId: business.id };
  if (req.query.campaignId) where.campaignId = String(req.query.campaignId);
  ok(res, metrics.findMany(where, { orderBy: 'date ASC' }));
});
