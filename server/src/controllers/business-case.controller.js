import { ok } from '../utils/http.js';
import { businessCase } from '../services/business-case.service.js';

export function get(req, res) {
  ok(res, businessCase);
}
