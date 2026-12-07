import { campaigns, metrics } from '../models/index.js';

const round = (n, digits = 3) => (Number.isFinite(n) ? Number(n.toFixed(digits)) : 0);
const sum = (rows, field) => rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);

export function calculate(rows) {
  const totals = {
    impressions: sum(rows, 'impressions'),
    reach: sum(rows, 'reach'),
    clicks: sum(rows, 'clicks'),
    conversions: sum(rows, 'conversions'),
    revenue: sum(rows, 'revenue'),
    spend: sum(rows, 'spend'),
  };
  return {
    ...totals,
    ctr: totals.impressions ? round(totals.clicks / totals.impressions) : 0,
    conversionRate: totals.clicks ? round(totals.conversions / totals.clicks) : 0,
    roi: totals.spend ? round((totals.revenue - totals.spend) / totals.spend) : 0,
    cac: totals.conversions ? Math.round(totals.spend / totals.conversions) : 0,
    metricDays: new Set(rows.map((r) => r.date)).size,
  };
}

function filterRows(businessId, { campaignId, from, to } = {}) {
  return metrics.findMany({ businessId, ...(campaignId ? { campaignId } : {}) }).filter((row) => {
    if (from && row.date < from) return false;
    if (to && row.date > to) return false;
    return true;
  });
}

export function overview(businessId, filters = {}) {
  const rows = filterRows(businessId, filters);
  const campaignRows = campaigns.findMany({ businessId }, { orderBy: 'createdAt DESC' });
  const perCampaign = campaignRows.map((campaign) => {
    const own = metrics.findMany({ campaignId: campaign.id });
    return {
      id: campaign.id,
      title: campaign.title,
      status: campaign.status,
      goal: campaign.goal,
      budget: campaign.budget,
      ...calculate(own),
    };
  });
  return { totals: calculate(rows), perCampaign, campaignCount: campaignRows.length };
}

export function timeseries(businessId, filters = {}) {
  const rows = filterRows(businessId, filters);
  const byDate = new Map();
  for (const row of rows) {
    const entry = byDate.get(row.date) || {
      date: row.date,
      impressions: 0,
      reach: 0,
      clicks: 0,
      conversions: 0,
      revenue: 0,
      spend: 0,
    };
    for (const key of ['impressions', 'reach', 'clicks', 'conversions', 'revenue', 'spend'])
      entry[key] += Number(row[key]) || 0;
    byDate.set(row.date, entry);
  }
  return [...byDate.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({
      ...day,
      ctr: day.impressions ? round(day.clicks / day.impressions) : 0,
      conversionRate: day.clicks ? round(day.conversions / day.clicks) : 0,
    }));
}
