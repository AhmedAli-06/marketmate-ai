import { app } from '../server/src/app.js';
import { ensureSeed } from '../server/src/seed/demo.js';

let ready = null;

export default async function handler(req, res) {
  // Vercel rewrites /api/* here with the real path in ?path=.
  const url = new URL(req.url, 'http://local');
  const path = url.searchParams.get('path');
  if (path) {
    url.searchParams.delete('path');
    const query = url.searchParams.toString();
    req.url = `/api/${path}${query ? `?${query}` : ''}`;
  }

  if (!ready) ready = ensureSeed().catch((error) => console.error('Seed failed:', error.message));
  await ready;
  return app(req, res);
}
