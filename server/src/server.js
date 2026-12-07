import { app } from './app.js';
import { config } from './config/env.js';
import { ensureSeed } from './seed/demo.js';

await ensureSeed();

app.listen(config.port, () => {
  console.log(`MarketMate API on http://localhost:${config.port}  (AI: ${config.geminiKey ? 'live' : 'fallback'})`);
});
