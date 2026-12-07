import { z } from 'zod';
import { asyncHandler } from '../utils/async-handler.js';
import { ok } from '../utils/http.js';
import { getBusiness, saveBusiness } from '../services/business.service.js';

const businessSchema = z.object({
  name: z.string().trim().min(2, 'Business name is required.'),
  type: z.enum(['café', 'restaurant', 'retail', 'home-based', 'salon', 'other']),
  description: z.string().trim().max(600).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  tone: z.enum(['friendly', 'professional', 'playful', 'premium']).optional().default('friendly'),
  targetAudience: z.string().trim().max(400).optional().default(''),
  platforms: z
    .array(z.enum(['instagram', 'facebook', 'whatsapp', 'x']))
    .optional()
    .default(['instagram']),
  logoUrl: z.string().trim().optional().nullable(),
  brandColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Use a valid hex colour.')
    .optional()
    .default('#FF5A1F'),
  whatsappNumber: z.string().trim().max(20).optional().nullable(),
  monthlyBudget: z.coerce.number().min(0).optional().default(0),
  language: z.enum(['en', 'hi', 'kn', 'ur', 'hinglish']).optional().default('en'),
});

export const get = asyncHandler(async (req, res) => {
  ok(res, getBusiness(req.user.id));
});

export const save = asyncHandler(async (req, res) => {
  ok(res, saveBusiness(req.user.id, req.body));
});

export { businessSchema };
