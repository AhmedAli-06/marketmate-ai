import { z } from 'zod';
import { asyncHandler } from '../utils/async-handler.js';
import { ok, created, HttpError } from '../utils/http.js';
import { campaigns, products, metrics, reports } from '../models/index.js';
import { requireBusiness, ownedOrThrow } from '../services/business.service.js';

export const campaignSchema = z.object({
  title: z.string().trim().min(2, 'Campaign title is required.'),
  goal: z.enum(['awareness', 'sales', 'footfall', 'retention']).optional().default('sales'),
  productIds: z.array(z.string()).optional().default([]),
  segment: z.string().trim().optional().default(''),
  offer: z
    .object({ type: z.string(), value: z.coerce.number().optional(), description: z.string().optional() })
    .passthrough()
    .nullable()
    .optional(),
  channels: z.array(z.string()).optional().default([]),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  budget: z.coerce.number().min(0).optional().default(0),
  status: z.enum(['draft', 'active', 'completed']).optional().default('draft'),
  content: z
    .array(
      z
        .object({
          platform: z.string(),
          caption: z.string(),
          hashtags: z.array(z.string()).optional(),
          cta: z.string().optional(),
        })
        .passthrough()
    )
    .optional()
    .default([]),
  aiRationale: z.string().optional().nullable(),
});

function validProductIds(businessId, ids = []) {
  const owned = new Set(products.findMany({ businessId }).map((product) => product.id));
  return ids.filter((id) => owned.has(id));
}

export const list = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, campaigns.findMany({ businessId: business.id }, { orderBy: 'createdAt DESC' }));
});

export const get = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const campaign = ownedOrThrow(campaigns, req.params.id, business.id, 'Campaign');
  ok(res, {
    campaign,
    metrics: metrics.findMany({ campaignId: campaign.id }, { orderBy: 'date ASC' }),
    reports: reports.findMany({ campaignId: campaign.id }, { orderBy: 'createdAt DESC' }),
  });
});

export const create = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const campaign = campaigns.insert({
    ...req.body,
    productIds: validProductIds(business.id, req.body.productIds),
    businessId: business.id,
  });
  created(res, campaign);
});

export const update = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const campaign = ownedOrThrow(campaigns, req.params.id, business.id, 'Campaign');
  const patch = { ...req.body };
  if (patch.productIds) patch.productIds = validProductIds(business.id, patch.productIds);
  ok(res, campaigns.update(campaign.id, patch));
});

export const remove = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const campaign = ownedOrThrow(campaigns, req.params.id, business.id, 'Campaign');
  metrics.findMany({ campaignId: campaign.id }).forEach((row) => metrics.remove(row.id));
  reports.findMany({ campaignId: campaign.id }).forEach((row) => reports.remove(row.id));
  campaigns.remove(campaign.id);
  ok(res, { id: campaign.id });
});

export function campaignForBusiness(id, businessId) {
  const campaign = campaigns.findById(id);
  if (!campaign || campaign.businessId !== businessId) throw new HttpError(404, 'Campaign not found.');
  return campaign;
}
