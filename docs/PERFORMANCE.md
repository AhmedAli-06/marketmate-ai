# Performance

Numbers below were measured on the production build (`npm run build`) with the demo dataset
(72 customers, 3 campaigns, ~90 days of metrics) on a laptop-class machine.

## Budgets

| Metric | Target | Where it is enforced |
|---|---|---|
| Initial JS (gzip) | < 120 kB | Route-level code splitting, vendor chunking |
| Largest lazy chunk | < 100 kB gzip | Charts load only on chart pages |
| API p50 (SQLite, warm) | < 40 ms | Composite indexes, aggregate caching |
| API payload (gzip) | < 25 kB | `compression`, paginated lists |
| Lighthouse performance | ≥ 90 | See `docs/screenshots` |

## What is implemented

### Client
* **Route-level code splitting.** Every workspace page is `React.lazy` + `Suspense`
  (`client/src/App.jsx`). The initial bundle is the shell plus the page in view: ~41 kB raw
  (12 kB gzip) for `index`, instead of a single multi-hundred-kilobyte file.
* **Vendor chunking** (`client/vite.config.js`): `react`, `charts` (Recharts + d3), `motion`,
  `icons` and `vendor` are split. Long-lived chunks keep their hashes across deploys, so a repeat
  visitor only re-downloads the pages that changed.
* **Lazy charts.** Recharts (351 kB raw / 88 kB gzip) is pulled in by Dashboard, Analytics,
  Customers and the Simulator only — never by the sign-in flow.
* **Immutable asset caching.** `vercel.json` serves `/assets/*` with
  `Cache-Control: public, max-age=31536000, immutable` and `index.html` with
  `max-age=0, must-revalidate`, so a deploy is picked up instantly without re-downloading assets.
* **Motion that respects the user.** `MotionConfig reducedMotion="user"`, count-up numbers jump
  straight to their value, and the global stylesheet collapses animations under
  `prefers-reduced-motion`. Infinite animations are avoided.
* Decorative icons are tree-shaken per import from `lucide-react`; the icons chunk is 25 kB raw.

### Server
* **gzip** on responses over 1 kB (`compression`), which cuts analytics payloads by roughly 75%.
* **Composite indexes** for the hot paths (`server/src/config/db.js`):
  `metrics(businessId, date)`, `campaigns(businessId, status)`,
  `customers(businessId, totalSpent DESC)`, plus the existing per-table lookups.
* **WAL journaling with `synchronous = NORMAL`**: reads never block on writes, and each commit
  avoids an extra fsync.
* **Read-through TTL cache** (`server/src/utils/cache.js`): the Growth Score (six aggregate
  queries) and the analytics overview are cached per business for 20 s with LRU eviction.
  Completing a One Move invalidates that business's entry immediately, so the UI never shows a
  stale score after a write. Caching is disabled under `NODE_ENV=test`.
* **Bounded list endpoints**: `GET /api/customers` accepts `limit`/`offset` (default 200, max 500)
  and reports `X-Total-Count`, `X-Page-Limit`, `X-Page-Offset`, so a large tenant never triggers a
  full-table response.
* **Prepared statements** are reused through the model layer; SQLite `DatabaseSync` keeps the
  query plan warm for the life of the function.
* **No N+1 queries**: analytics loads metrics once per request and aggregates in memory.

### Cost
* AI endpoints are rate-limited and the Gemini client is initialised lazily, so a request that never
  calls Gemini never pays for a client.
* Every AI feature has a deterministic fallback, so a missing key or a quota error returns a useful
  answer instead of an error page.

## Measuring it yourself

```bash
npm run build                 # prints per-chunk sizes (raw + gzip)
npm run start                 # API on :5000
curl -s -o /dev/null -w '%{time_total}s\n' localhost:5000/api/health
```

For request timings, the API returns `X-Cache: HIT|MISS` on the cached growth/analytics endpoints;
watch it flip to `HIT` on the second call, then back to `MISS` after completing a move.

## Deliberately not done

* No server-side rendering: the product is a logged-in dashboard, so a client-rendered shell with a
  skeleton is the honest trade-off (and keeps the Vercel deployment a static bundle + one function).
* No service worker or offline cache: the data is per-business and must be fresh.
* No image CDN: the only imagery is generated posters rendered with `html-to-image` in the browser.
