import { asyncHandler } from '../utils/async-handler.js';
import { ok } from '../utils/http.js';
import { requireBusiness } from '../services/business.service.js';
import { computeGrowth, todayMove, completeMove } from '../services/growth.service.js';

export const score = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, { ...computeGrowth(business.id), todayMove: todayMove(business.id) });
});

export const getMove = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, todayMove(business.id));
});

export const patchMove = asyncHandler(async (req, res) => {
  const business = requireBusiness(req.user.id);
  ok(res, completeMove(business.id, req.params.id));
});
