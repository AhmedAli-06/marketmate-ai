import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { HttpError } from '../utils/http.js';
import { users } from '../models/index.js';

export function signToken(user) {
  return jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: '7d' });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Please sign in to continue.'));
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = users.findById(payload.sub);
    if (!user) return next(new HttpError(401, 'Your session is no longer valid. Please sign in again.'));
    req.user = { id: user.id, name: user.name, email: user.email };
    next();
  } catch {
    next(new HttpError(401, 'Your session expired. Please sign in again.'));
  }
}
