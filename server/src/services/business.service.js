import { businesses } from '../models/index.js';
import { HttpError } from '../utils/http.js';

export function getBusiness(userId) {
  return businesses.findOne({ userId });
}

export function requireBusiness(userId) {
  const business = getBusiness(userId);
  if (!business) throw new HttpError(400, 'Create your business profile first.');
  return business;
}

export function saveBusiness(userId, input) {
  const existing = getBusiness(userId);
  if (existing) return businesses.update(existing.id, input);
  return businesses.insert({ userId, ...input });
}

export function ownedOrThrow(repo, id, businessId, label) {
  const row = repo.findById(id);
  if (!row || row.businessId !== businessId) throw new HttpError(404, `${label} not found.`);
  return row;
}
