import { app } from '../server/src/app.js';
import { ensureSeed } from '../server/src/seed/demo.js';

let ready = null;

export default async function handler(req, res) {
  if (!req.url.startsWith('/api')) req.url = `/api${req.url === '/' ? '' : req.url}`;
  if (!ready) ready = ensureSeed().catch((error) => console.error('Seed failed:', error.message));
  await ready;
  return app(req, res);
}
