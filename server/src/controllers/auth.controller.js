import { asyncHandler } from '../utils/async-handler.js';
import { ok, created } from '../utils/http.js';
import * as authService from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  created(res, await authService.register(req.body));
});

export const login = asyncHandler(async (req, res) => {
  ok(res, await authService.login(req.body));
});

export const me = asyncHandler(async (req, res) => {
  ok(res, authService.me(req.user.id));
});
