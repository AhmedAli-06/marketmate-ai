import { asyncHandler } from '../utils/async-handler.js';
import { ok, created } from '../utils/http.js';
import { customers } from '../models/index.js';
import { requireBusiness } from '../services/business.service.js';
import { tagCustomers, summarizeSegments } from '../services/segmentation.service.js';
import { parseCsv } from '../utils/csv.js';
import { pagination, setPaginationHeaders } from '../utils/pagination.js';

export const list = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const { limit, offset } = pagination(req.query);
  const total = customers.count({ businessId: business.id });
  const rows = customers.findMany({ businessId: business.id }, { orderBy: 'name ASC', limit, offset });
  setPaginationHeaders(res, { total, limit, offset });
  ok(res, tagCustomers(rows));
});

export const segments = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const tagged = tagCustomers(customers.findMany({ businessId: business.id }));
  ok(res, { segments: summarizeSegments(tagged), total: tagged.length });
});

export const importCustomers = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  let rows = [];
  if (Array.isArray(req.body)) rows = req.body;
  else if (Array.isArray(req.body?.customers)) rows = req.body.customers;
  else if (typeof req.body?.csv === 'string') rows = parseCsv(req.body.csv);
  else if (typeof req.body?.text === 'string') rows = parseCsv(req.body.text);

  let imported = 0;
  let skipped = 0;
  for (const row of rows) {
    const name = String(row.name || '').trim();
    if (!name) {
      skipped += 1;
      continue;
    }
    const orderCount = Number(row.orderCount ?? row.orders ?? 1);
    const totalSpent = Number(row.totalSpent ?? row.spent ?? 0);
    const lastOrderAt = row.lastOrderAt || row.lastOrder || new Date().toISOString();
    const source = ['walk-in', 'instagram', 'referral', 'other'].includes(row.source) ? row.source : 'other';
    customers.insert({
      businessId: business.id,
      name,
      phone: row.phone ? String(row.phone).trim() : null,
      email: row.email ? String(row.email).trim() : null,
      totalSpent: Number.isFinite(totalSpent) ? Math.max(0, totalSpent) : 0,
      orderCount: Number.isFinite(orderCount) ? Math.max(0, Math.round(orderCount)) : 1,
      lastOrderAt: String(lastOrderAt),
      source,
    });
    imported += 1;
  }
  created(res, { imported, skipped, total: customers.count({ businessId: business.id }) });
});
