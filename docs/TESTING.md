# Testing

MarketMate AI ships with a real automated test suite: **248 tests across 27 files**, run by
[Vitest](https://vitest.dev) with two projects (Node for the API, jsdom for the UI), plus
[Supertest](https://github.com/ladjs/supertest) for HTTP-level integration tests and
[Testing Library](https://testing-library.com) + [jest-axe](https://github.com/nickcolley/jest-axe)
for component and accessibility tests.

```bash
npm test              # everything, once
npm run test:watch    # watch mode while you work
npm run test:coverage # same run + coverage/ (HTML report included)
```

CI (GitHub Actions) runs lint, the format check, the full suite and the production build on every
push and pull request: `.github/workflows/ci.yml`.

## What is covered

### Server — `server/test`

| Layer | Files | What it proves |
|---|---|---|
| Unit | `unit/csv.test.js`, `segmentation`, `pulse`, `analytics`, `growth`, `schemas`, `ai-service`, `cache`, `pagination`, `rate-limit` | Pure business rules: CSV parsing, RFM-style segmentation, the Growth Score formula (a fixed 86 for a known fixture), the offer/break-even simulator, zod schemas, the safe JSON parser used on Gemini output, cache eviction + TTL, page-size clamping. |
| Integration | `integration/auth`, `business-products`, `campaigns-analytics`, `customers`, `growth-pulse`, `ai`, `security` | Full request → route → controller → SQLite → response flow through Supertest against the real Express app. |
| Security | `integration/security.test.js` | Helmet headers, CSP, Permissions-Policy, CORS allow-list, malformed JSON → 400, >100 kB bodies → 413, prototype pollution ignored, rate-limit headers, no stack traces or password hashes in responses. |

### Client — `client/src/**/*.test.jsx`

| File | What it proves |
|---|---|
| `utils/format.test.js` | Currency, compact numbers, percentages, date labels, clamping, status tones. |
| `utils/simulator.test.js` | The profit model behind the Offer Simulator: discount maths, break-even, margin warnings, hostile input. |
| `api/client.test.js` | The axios wrapper: envelope unwrapping, bearer token from storage, friendly error messages. |
| `components/ui/Button`, `Modal`, `Fields`, `ScoreRing` | Behaviour + accessibility: disabled/loading states, Escape + focus return, `aria-invalid`/`aria-describedby`, accessible score names. |
| `context/ToastContext` | Toasts are announced (`role="status"` / `role="alert"`), dismissible, and fail loudly outside the provider. |
| `hooks/useCountUp` | Respects `prefers-reduced-motion` and never renders nonsense values. |
| `pages/Login` | Real render of the page: labelled fields, demo autofill, success redirect, rejected credentials in an `alert`, link to registration. |

Every component test finishes with a `jest-axe` assertion, so an accessibility regression fails CI.

## How the suite stays deterministic

* `vitest.config.js` defines two projects with their own `root`, so `server` runs in Node and
  `client` runs in jsdom without leaking globals.
* The server project runs in a **single forked process** (`fileParallelism: false`,
  `pool: 'forks'`, `singleFork: true`) because `node:sqlite` is synchronous and file-based.
* `server/test/global-setup.js` deletes `server/data/test-marketmate.db*` before and after the run.
  Tests never touch the development database.
* Every test registers its own user with a random email and works inside its own `businessId`, so
  tests cannot see each other's rows even when they share a file.
* `NODE_ENV=test` disables AI calls (`GEMINI_API_KEY` is blank, so services return labelled
  fallbacks), disables HTTP logging, and raises rate limits so the suite does not trip them.
* Time-sensitive tests use `vi.useFakeTimers()` instead of `setTimeout`.

## Writing a new test

```js
import { api, authed, setupBusiness } from '../helpers.js';

it('creates a campaign for the signed-in business', async () => {
  const { token } = await setupBusiness();          // user + business
  const res = await authed(api.post('/api/campaigns'), token).send({ title: 'Diwali push', goal: 'sales' });
  expect(res.status).toBe(201);
  expect(res.body.data.businessId).toBeTruthy();
});
```

`server/test/helpers.js` exposes `api`, `authed`, `uniqueEmail`, `setupBusiness`,
`createProduct`, `createCampaign` and `createMetric`. Client tests get `test/setup.js`, which
registers jest-dom matchers, extends `expect` with `toHaveNoViolations`, and stubs
`matchMedia`/`ResizeObserver`/`IntersectionObserver` so chart and motion components render in jsdom.

## Coverage

`npm run test:coverage` writes `coverage/` (text summary + browsable HTML). Coverage is
deliberately concentrated on the layers that carry business risk instead of on presentational page
code, because a silent bug in a service costs a business money while a missing test on a static
marketing panel costs nothing:

| Area | Lines | Functions |
|---|---|---|
| `server/src/services` | 96% | 94% |
| `server/src/controllers` | 95% | 100% |
| `server/src/models` | 97% | 93% |
| `server/src/middleware` | 93% | 88% |
| `server/src/routes` | 100% | 100% |
| `server/src/utils` | 100% | 94% |
| `client/src/utils` | 88% | 92% |
| Project total (all files) | 30% | 76% |

The project-wide line number is low because every route file, layout and presentational page is
counted; the server (API surface, validation, auth, aggregates) — the part that can leak data or
compute a wrong number — sits at 93–100%.

## Manual smoke test (before a release)

1. `npm run setup && npm run seed && npm run dev`.
2. Sign in with `demo@marketmate.ai` / `Demo@1234`.
3. Visit Dashboard, Products, Content Studio, Campaigns, Customers, Analytics, Poster Studio,
   Offer Simulator, Weekly Digest, Business Case.
4. Generate one AI response with no `GEMINI_API_KEY` set — every panel must fall back, never throw.
5. Check the browser console is clean and every chart has a visible title and an accessible name.