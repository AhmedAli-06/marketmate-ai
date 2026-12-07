import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { HttpError } from '../utils/http.js';
import { users } from '../models/index.js';

const ALGORITHM = 'HS256';

/** Signs a short-lived bearer token. Only HS256 is accepted on verification. */
export function signToken(user) {
  return jwt.sign({ sub: user.id, typ: 'access' }, config.jwtSecret, {
    algorithm: ALGORITHM,
    expiresIn: config.jwtExpiresIn,
    issuer: 'marketmate-ai',
  });
}

/** Extracts a bearer token while ignoring other auth schemes. */
export function readBearerToken(header = '') {
  const [scheme, value] = header.split(' ');
  return scheme?.toLowerCase() === 'bearer' && value ? value : null;
}

export function requireAuth(req, res, next) {
  const token = readBearerToken(req.headers.authorization || '');
  if (!token) return next(new HttpError(401, 'Please sign in to continue.'));

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: [ALGORITHM], issuer: 'marketmate-ai' });
    const user = users.findById(payload.sub);
    if (!user) return next(new HttpError(401, 'Your session is no longer valid. Please sign in again.'));
    req.user = { id: user.id, name: user.name, email: user.email };
    next();
  } catch {
    next(new HttpError(401, 'Your session expired. Please sign in again.'));
  }
}
