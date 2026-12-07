import { asyncHandler } from '../utils/async-handler.js';
import { ok } from '../utils/http.js';
import { requireBusiness } from '../services/business.service.js';
import { upcomingEvents } from '../services/pulse.service.js';

export const list = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  const days = Math.min(365, Math.max(1, Number(req.query.days) || 45));
  ok(res, { events: upcomingEvents(business.type, days), days, businessType: business.type });
});
