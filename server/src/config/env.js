import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const serverRoot = fileURLToPath(new URL('../../', import.meta.url));
dotenv.config({ path: path.join(serverRoot, '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

const rawDbPath = process.env.DATABASE_PATH || (process.env.VERCEL ? '/tmp/marketmate.db' : './data/marketmate.db');
const DEV_SECRET = 'marketmate-dev-secret-change-me';

const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

/**
 * Browser origins allowed to call the API. `CLIENT_ORIGINS` accepts a
 * comma-separated list, so a preview deployment and production can coexist.
 */
function resolveOrigins() {
  const extra = (process.env.CLIENT_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const defaults = [
    clientOrigin,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'https://marketmate-ai-two.vercel.app',
  ];
  return [...new Set([...defaults, ...extra])];
}

function resolveJwtSecret() {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (secret.length >= 32) return secret;
  if (isProduction) {
    // A weak or missing secret in production is a real vulnerability, not a warning.
    throw new Error('JWT_SECRET must be set to at least 32 characters in production.');
  }
  return DEV_SECRET;
}

const numberFromEnv = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const config = {
  nodeEnv,
  isProduction,
  isTest,
  port: Number(process.env.PORT) || 5000,
  dbPath: path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(serverRoot, rawDbPath),
  jwtSecret: resolveJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptRounds: numberFromEnv(process.env.BCRYPT_ROUNDS, isProduction ? 12 : 10),
  geminiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  clientOrigin,
  allowedOrigins: resolveOrigins(),
  bodyLimit: process.env.BODY_LIMIT || '100kb',
  // Read-through cache for expensive aggregates; disabled under test so every case is fresh.
  cacheTtlMs: numberFromEnv(process.env.CACHE_TTL_MS, isTest ? 0 : 20_000),
  rateLimit: {
    global: numberFromEnv(process.env.RATE_LIMIT_GLOBAL, isTest ? 100000 : 600),
    authWindowMs: numberFromEnv(process.env.RATE_LIMIT_AUTH_WINDOW_MS, 10 * 60 * 1000),
    auth: numberFromEnv(process.env.RATE_LIMIT_AUTH, isTest ? 100000 : 25),
    ai: numberFromEnv(process.env.RATE_LIMIT_AI, isTest ? 100000 : 40),
    aiWindowMs: numberFromEnv(process.env.RATE_LIMIT_AI_WINDOW_MS, 60 * 1000),
  },
};

export const AI_ENABLED = Boolean(config.geminiKey);
