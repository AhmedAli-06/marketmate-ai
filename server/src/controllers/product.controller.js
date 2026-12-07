import { z } from 'zod';
import { asyncHandler } from '../utils/async-handler.js';
import { ok, created } from '../utils/http.js';
import { products } from '../models/index.js';
import { requireBusiness, ownedOrThrow } from '../services/business.service.js';

export const productSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required.'),
  category: z.string().trim().max(80).optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
  price: z.coerce.number().min(0, 'Price cannot be negative.'),
  cost: z.coerce.number().min(0).optional().nullable(),
  isFeatured: z.coerce.boolean().optional().default(false),
});

export const list = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, products.findMany({ businessId: business.id }, { orderBy: 'createdAt ASC' }));
});

export const create = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  created(res, products.insert({ ...req.body, businessId: business.id }));
});

export const update = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const product = ownedOrThrow(products, req.params.id, business.id, 'Product');
  ok(res, products.update(product.id, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const product = ownedOrThrow(products, req.params.id, business.id, 'Product');
  products.remove(product.id);
  ok(res, { id: product.id });
});
