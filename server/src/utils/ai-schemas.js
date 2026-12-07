import { z } from 'zod';

const ids = z.array(z.string()).optional().default([]);
const language = z.enum(['en', 'hi', 'kn', 'ur', 'hinglish']).optional();
const platform = z.enum(['instagram', 'facebook', 'whatsapp', 'x']);

export const contentSchema = z.object({
  productIds: z.array(z.string()).min(1, 'Pick at least one product.'),
  platform,
  goal: z.string().optional(),
  tone: z.enum(['friendly', 'professional', 'playful', 'premium']).optional(),
  variants: z.coerce.number().min(1).max(5).optional().default(3),
  language,
});

export const campaignsSchema = z.object({
  productIds: ids,
  goal: z.enum(['awareness', 'sales', 'footfall', 'retention']).optional(),
  budget: z.coerce.number().min(0).optional(),
  occasion: z.string().optional().nullable(),
});

export const segmentsSchema = z.object({}).optional().default({});

export const offersSchema = z.object({
  productIds: z.array(z.string()).min(1, 'Pick at least one product.'),
  goal: z.enum(['awareness', 'sales', 'footfall', 'retention']).optional(),
  segment: z.string().optional(),
  language,
});

export const improvementsSchema = z.object({
  campaignId: z.string().min(1),
});

export const oneMoveSchema = z.object({
  swap: z.coerce.boolean().optional().default(false),
});

export const voiceBriefSchema = z.object({
  text: z.string().trim().min(3, 'Say or type a short brief.').max(1200),
  language,
});

export const digestSchema = z.object({}).optional().default({});

export const coachSchema = z.object({
  question: z.string().trim().min(2, 'Ask a question.').max(500),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() }))
    .max(10)
    .optional()
    .default([]),
});
