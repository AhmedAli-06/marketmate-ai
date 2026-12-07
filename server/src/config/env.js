import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const serverRoot = fileURLToPath(new URL('../../', import.meta.url));
dotenv.config({ path: path.join(serverRoot, '.env') });

const rawDbPath = process.env.DATABASE_PATH || (process.env.VERCEL ? '/tmp/marketmate.db' : './data/marketmate.db');

export const config = {
  port: Number(process.env.PORT) || 5000,
  dbPath: path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(serverRoot, rawDbPath),
  jwtSecret: process.env.JWT_SECRET || 'marketmate-dev-secret-change-me',
  geminiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};

export const AI_ENABLED = Boolean(config.geminiKey);
