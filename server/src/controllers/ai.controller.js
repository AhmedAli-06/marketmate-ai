import { asyncHandler } from '../utils/async-handler.js';
import { HttpError, ok, created } from '../utils/http.js';
import { businesses, products, campaigns, metrics, reports, customers } from '../models/index.js';
import { requireBusiness, ownedOrThrow } from '../services/business.service.js';
import { calculate } from '../services/analytics.service.js';
import { tagCustomers, summarizeSegments } from '../services/segmentation.service.js';
import { computeGrowth, getOrCreateMove } from '../services/growth.service.js';
import * as aiService from '../services/ai.service.js';

const dateOnly = (date) => date.toISOString().slice(0, 10);
const daysAgo = (n) => {
  const date = new Date();
  date.setDate(date.getDate() - n);
  return dateOnly(date);
};

function pickProducts(businessId, ids = []) {
  const all = products.findMany({ businessId }, { orderBy: 'createdAt ASC' });
  if (!ids.length) return all;
  return all.filter((product) => ids.includes(product.id));
}

export const content = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const items = pickProducts(business.id, req.body.productIds);
  if (!items.length) throw new HttpError(400, 'Add at least one product first.');
  ok(
    res,
    await aiService.generateContent({
      business,
      products: items,
      platform: req.body.platform,
      goal: req.body.goal,
      tone: req.body.tone || business.tone,
      variants: req.body.variants,
      language: req.body.language || business.language,
    })
  );
});

export const campaignIdeas = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const items = pickProducts(business.id, req.body.productIds || []);
  if (!items.length) throw new HttpError(400, 'Add at least one product first.');
  ok(
    res,
    await aiService.suggestCampaigns({
      business,
      products: items,
      goal: req.body.goal,
      budget: req.body.budget || business.monthlyBudget,
      occasion: req.body.occasion,
    })
  );
});

export const segments = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const items = products.findMany({ businessId: business.id });
  if (!items.length) throw new HttpError(400, 'Add at least one product first.');
  ok(res, await aiService.suggestSegments({ business, products: items }));
});

export const offers = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const items = pickProducts(business.id, req.body.productIds);
  if (!items.length) throw new HttpError(400, 'Add at least one product first.');
  ok(
    res,
    await aiService.recommendOffers({
      business,
      products: items,
      goal: req.body.goal,
      segment: req.body.segment,
      language: req.body.language || business.language,
    })
  );
});

export const improvements = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const campaign = ownedOrThrow(campaigns, req.body.campaignId, business.id, 'Campaign');
  const rows = metrics.findMany({ campaignId: campaign.id }, { orderBy: 'date ASC' });
  const result = await aiService.suggestImprovements({ campaign, rows });
  const report = reports.insert({
    businessId: business.id,
    campaignId: campaign.id,
    summary: result.summary,
    insights: result.insights,
    actions: result.actions,
    source: result.source,
  });
  created(res, report);
});

export const oneMove = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const move = await getOrCreateMove(business.id, business, { swap: Boolean(req.body?.swap) });
  ok(res, { move, score: computeGrowth(business.id).total });
});

export const voiceBrief = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const items = products.findMany({ businessId: business.id });
  const result = await aiService.parseVoiceBrief({
    text: req.body.text,
    language: req.body.language || business.language,
    products: items,
    business,
  });
  const hinted = result.productHints || [];
  const matchedProductIds = items
    .filter((product) => hinted.some((hint) => product.name.toLowerCase().includes(String(hint).toLowerCase().split(' ')[0])))
    .map((product) => product.id);
  ok(res, { ...result, matchedProductIds });
});

export const digest = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const from = daysAgo(6);
  const rows = metrics.findMany({ businessId: business.id }).filter((row) => row.date >= from);
  const campaignRows = campaigns.findMany({ businessId: business.id });
  const campaignData = campaignRows.map((campaign) => ({
    title: campaign.title,
    status: campaign.status,
    ...calculate(metrics.findMany({ campaignId: campaign.id }).filter((row) => row.date >= from)),
  }));
  ok(res, await aiService.generateDigest({ business, numbers: calculate(rows), campaigns: campaignData }));
});

export const coach = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const growth = computeGrowth(business.id);
  const campaignRows = campaigns.findMany({ businessId: business.id });
  const campaignData = campaignRows.map((campaign) => {
    const totals = calculate(metrics.findMany({ campaignId: campaign.id }));
    return {
      title: campaign.title,
      goal: campaign.goal,
      status: campaign.status,
      offer: campaign.offer,
      ctr: totals.ctr,
      conversionRate: totals.conversionRate,
      revenue: totals.revenue,
      spend: totals.spend,
    };
  });
  const segmentData = summarizeSegments(tagCustomers(customers.findMany({ businessId: business.id })));
  const context = {
    business: {
      name: business.name,
      type: business.type,
      city: business.city,
      tone: business.tone,
      targetAudience: business.targetAudience,
      platforms: business.platforms,
      monthlyBudget: business.monthlyBudget,
    },
    products: products.findMany({ businessId: business.id }).map((product) => ({
      name: product.name,
      price: product.price,
      cost: product.cost,
    })),
    score: {
      total: growth.total,
      weakest: growth.weakest,
      subs: growth.subs.map((sub) => ({ label: sub.label, score: sub.score, hint: sub.hint })),
    },
    campaigns: campaignData,
    segments: segmentData,
    lastSevenDays: calculate(metrics.findMany({ businessId: business.id }).filter((row) => row.date >= daysAgo(6))),
  };
  ok(res, await aiService.coachReply({ question: req.body.question, context }));
});
