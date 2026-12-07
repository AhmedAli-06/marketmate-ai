import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../utils/schemas.js';
import { contentSchema, campaignsSchema, segmentsSchema, offersSchema, improvementsSchema, oneMoveSchema, voiceBriefSchema, digestSchema, coachSchema } from '../utils/ai-schemas.js';
import * as authController from '../controllers/auth.controller.js';
import { businessSchema } from '../controllers/business.controller.js';
import * as businessController from '../controllers/business.controller.js';
import { productSchema } from '../controllers/product.controller.js';
import * as productController from '../controllers/product.controller.js';
import { campaignSchema } from '../controllers/campaign.controller.js';
import * as campaignController from '../controllers/campaign.controller.js';
import { metricSchema } from '../controllers/metric.controller.js';
import * as metricController from '../controllers/metric.controller.js';
import * as customerController from '../controllers/customer.controller.js';
import * as analyticsController from '../controllers/analytics.controller.js';
import * as growthController from '../controllers/growth.controller.js';
import * as pulseController from '../controllers/pulse.controller.js';
import * as businessCaseController from '../controllers/business-case.controller.js';
import * as aiController from '../controllers/ai.controller.js';

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many AI requests. Wait a minute and try again.' },
});

export function apiRoutes() {
  const router = Router();

  router.get('/health', (req, res) => res.json({ ok: true, data: { status: 'healthy', time: new Date().toISOString() } }));
  router.post('/auth/register', validate(registerSchema), authController.register);
  router.post('/auth/login', validate(loginSchema), authController.login);

  // Everything below requires a valid JWT.
  router.use(requireAuth);

  router.get('/auth/me', authController.me);

  router.get('/business', businessController.get);
  router.put('/business', validate(businessSchema), businessController.save);

  router.get('/products', productController.list);
  router.post('/products', validate(productSchema), productController.create);
  router.put('/products/:id', validate(productSchema.partial()), productController.update);
  router.delete('/products/:id', productController.remove);

  router.get('/campaigns', campaignController.list);
  router.post('/campaigns', validate(campaignSchema), campaignController.create);
  router.get('/campaigns/:id', campaignController.get);
  router.put('/campaigns/:id', validate(campaignSchema.partial()), campaignController.update);
  router.delete('/campaigns/:id', campaignController.remove);

  router.get('/customers', customerController.list);
  router.post('/customers/import', customerController.importCustomers);
  router.get('/customers/segments', customerController.segments);

  router.post('/metrics', validate(metricSchema), metricController.create);
  router.get('/metrics', metricController.list);

  router.get('/analytics/overview', analyticsController.getOverview);
  router.get('/analytics/timeseries', analyticsController.getTimeseries);

  router.get('/growth/score', growthController.score);
  router.get('/growth/move', growthController.getMove);
  router.patch('/growth/move/:id', growthController.patchMove);

  router.get('/pulse', pulseController.list);
  router.get('/business-case', businessCaseController.get);

  router.use('/ai', aiLimiter);
  router.post('/ai/content', validate(contentSchema), aiController.content);
  router.post('/ai/campaigns', validate(campaignsSchema), aiController.campaignIdeas);
  router.post('/ai/segments', validate(segmentsSchema), aiController.segments);
  router.post('/ai/offers', validate(offersSchema), aiController.offers);
  router.post('/ai/improvements', validate(improvementsSchema), aiController.improvements);
  router.post('/ai/one-move', validate(oneMoveSchema), aiController.oneMove);
  router.post('/ai/voice-brief', validate(voiceBriefSchema), aiController.voiceBrief);
  router.post('/ai/weekly-digest', validate(digestSchema), aiController.digest);
  router.post('/ai/coach', validate(coachSchema), aiController.coach);

  return router;
}
