export const SEGMENT_NAMES = ['High-value', 'Loyal', 'At-risk', 'New', 'Occasional'];

const sum = (rows, field) => rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);
const round = (n) => Math.round(n * 10) / 10;

export function daysSince(dateString) {
  if (!dateString) return 9999;
  return Math.floor((Date.now() - new Date(dateString).getTime()) / 86400000);
}

export function tagCustomers(rows) {
  const sorted = [...rows].sort((a, b) => b.totalSpent - a.totalSpent);
  const highValueIds = new Set(sorted.slice(0, Math.ceil(rows.length * 0.2)).map((c) => c.id));
  return rows.map((customer) => {
    const days = daysSince(customer.lastOrderAt);
    let segmentTag = 'Occasional';
    if (highValueIds.has(customer.id)) segmentTag = 'High-value';
    else if (customer.orderCount >= 5) segmentTag = 'Loyal';
    else if (days > 45) segmentTag = 'At-risk';
    else if (customer.orderCount === 1 && days <= 30) segmentTag = 'New';
    return { ...customer, segmentTag, daysSinceOrder: days };
  });
}

export function summarizeSegments(tagged) {
  const totalCustomers = tagged.length || 1;
  const totalRevenue = sum(tagged, 'totalSpent') || 1;
  return SEGMENT_NAMES.map((name) => {
    const rows = tagged.filter((c) => c.segmentTag === name);
    const revenue = sum(rows, 'totalSpent');
    return {
      name,
      count: rows.length,
      percentCustomers: round((rows.length / totalCustomers) * 100),
      percentRevenue: round((revenue / totalRevenue) * 100),
      revenue: Math.round(revenue),
      avgSpend: rows.length ? Math.round(revenue / rows.length) : 0,
    };
  });
}
