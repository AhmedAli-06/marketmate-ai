import { products, campaigns, customers, metrics, dailyMoves } from '../models/index.js';
import { generateOneMove } from './ai.service.js';
import { upcomingEvents } from './pulse.service.js';

const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
const sum = (rows, field) => rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);
const dateOnly = (date) => date.toISOString().slice(0, 10);

function streakFor(businessId) {
  const done = dailyMoves.findMany({ businessId, status: 'done' });
  const days = new Set(done.map((row) => row.date));
  const cursor = new Date();
  if (!days.has(dateOnly(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dateOnly(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeGrowth(businessId) {
  const now = new Date();
  const since = new Date(now);
  since.setDate(since.getDate() - 13);
  const sinceDate = dateOnly(since);

  const metricRows = metrics.findMany({ businessId });
  const recentMetrics = metricRows.filter((row) => row.date >= sinceDate);
  const campaignRows = campaigns.findMany({ businessId });
  const productRows = products.findMany({ businessId });
  const customerRows = customers.findMany({ businessId });

  const impressions = sum(metricRows, 'impressions');
  const clicks = sum(metricRows, 'clicks');
  const conversions = sum(metricRows, 'conversions');
  const ctr = impressions ? clicks / impressions : 0;
  const convRate = clicks ? conversions / clicks : 0;
  const repeatShare = customerRows.length
    ? customerRows.filter((customer) => customer.orderCount > 1).length / customerRows.length
    : 0;
  const priced = productRows.filter((product) => product.cost != null && product.price > 0);
  const avgMargin = priced.length
    ? priced.reduce((total, product) => total + (product.price - product.cost) / product.price, 0) / priced.length
    : 0;
  const activeCampaigns = campaignRows.filter((campaign) => campaign.status === 'active').length;
  const liveCampaigns = campaignRows.filter((campaign) => campaign.status !== 'draft').length;
  const postingDays = new Set(recentMetrics.map((row) => row.date)).size;

  const subs = [
    {
      key: 'consistency',
      label: 'Posting consistency',
      score: clamp((postingDays / 12) * 100),
      weight: 20,
      hint: `${postingDays} of the last 14 days had campaign activity.`,
    },
    {
      key: 'activity',
      label: 'Campaign activity',
      score: clamp(activeCampaigns * 25 + liveCampaigns * 5 + Math.min(postingDays, 14)),
      weight: 15,
      hint: `${activeCampaigns} active campaign${activeCampaigns === 1 ? '' : 's'} right now.`,
    },
    {
      key: 'ctr',
      label: 'Ad CTR',
      score: clamp((ctr / 0.03) * 100),
      weight: 20,
      hint: `${(ctr * 100).toFixed(2)}% vs a 3% good benchmark.`,
    },
    {
      key: 'conversion',
      label: 'Conversion rate',
      score: clamp((convRate / 0.05) * 100),
      weight: 20,
      hint: `${(convRate * 100).toFixed(2)}% vs a 5% good benchmark.`,
    },
    {
      key: 'repeat',
      label: 'Repeat customers',
      score: clamp((repeatShare / 0.9) * 100),
      weight: 15,
      hint: `${Math.round(repeatShare * 100)}% of customers ordered more than once.`,
    },
    {
      key: 'margin',
      label: 'Offer margin health',
      score: clamp((avgMargin / 0.9) * 100),
      weight: 10,
      hint: `Average product margin is ${Math.round(avgMargin * 100)}%.`,
    },
  ];

  const total = Math.round(subs.reduce((acc, sub) => acc + sub.score * sub.weight, 0) / 100);
  const weakest = [...subs].sort((a, b) => a.score - b.score)[0];
  return {
    total,
    subs,
    weakest,
    streak: streakFor(businessId),
    stats: {
      ctr: Number(ctr.toFixed(4)),
      conversionRate: Number(convRate.toFixed(4)),
      repeatShare: Number(repeatShare.toFixed(3)),
      avgMargin: Number(avgMargin.toFixed(3)),
      customers: customerRows.length,
      activeCampaigns,
    },
  };
}

export function todayMove(businessId) {
  return dailyMoves.findOne({ businessId, date: dateOnly(new Date()) });
}

export async function getOrCreateMove(businessId, business, { swap = false } = {}) {
  const existing = todayMove(businessId);
  if (existing && (!swap || existing.status === 'done')) return existing;

  if (existing) dailyMoves.remove(existing.id);
  const score = computeGrowth(businessId);
  const events = upcomingEvents(business.type, 45);
  const productRows = products.findMany({ businessId }, { orderBy: 'createdAt ASC' });

  const generated = await generateOneMove({
    business,
    products: productRows,
    weakest: score.weakest,
    event: events[0] || null,
    score: score.total,
  });

  try {
    return dailyMoves.insert({
      businessId,
      date: dateOnly(new Date()),
      move: {
        title: generated.title,
        why: generated.why,
        minutes: generated.minutes,
        impact: generated.impact,
        action: generated.action,
      },
      status: 'pending',
      source: generated.source,
    });
  } catch {
    // Two tabs can generate the same day's move at once; keep the first row.
    return todayMove(businessId);
  }
}

export function completeMove(businessId, moveId) {
  const move = dailyMoves.findById(moveId);
  if (!move || move.businessId !== businessId) return null;
  return dailyMoves.update(moveId, { status: 'done' });
}
