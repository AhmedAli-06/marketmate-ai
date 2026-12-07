# MarketMate AI

**Your marketing, one move a day.**

**Live demo:** https://marketmate-ai-two.vercel.app — `demo@marketmate.ai` / `Demo@1234`

MarketMate AI is a working prototype of a marketing assistant for small local businesses — cafés, shops and home businesses. Create a profile, add products, generate content, plan a campaign, understand customer segments, view analytics and get profit-safe offers, all without an agency.

## Stack

- **Client:** React 18 (Vite), Tailwind CSS, React Router, Recharts, Lucide, Framer Motion
- **Server:** Node.js + Express
- **Database:** SQLite via Node's built-in `node:sqlite` (zero install)
- **AI:** Gemini via `@google/genai` (server-only, with deterministic fallbacks)
- **Auth:** JWT + bcrypt

> The original brief specified MongoDB. This environment has no MongoDB server, so the data layer uses SQLite with the same document-style models. See `docs/DECISIONS.md`.

## Quick start

```bash
npm run setup
# macOS / Linux
cp server/.env.example server/.env
# Windows PowerShell
Copy-Item server\.env.example server\.env
npm run dev
```

Open http://localhost:5173. On first boot the server creates `server/data/marketmate.db` and seeds the demo business if the database is empty.

Demo login: **demo@marketmate.ai** / **Demo@1234**

The seeded demo starts at a **Growth Score of 58** with three visible weak spots (ad CTR, conversion rate, campaign activity), an upcoming Local Pulse occasion, a pending One Move, 72 customers across five segments, and two ready poster examples.

Optional — enable real Gemini output by putting a key in `server/.env`:

```
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-3.5-flash
```

Without a key every AI feature returns a labelled deterministic fallback, so the demo still runs.

## Screenshots

| Dashboard | Dark mode |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Dashboard in dark mode](docs/screenshots/dashboard-dark.png) |

| Analytics | Customers |
|---|---|
| ![Analytics](docs/screenshots/analytics.png) | ![Customer segments](docs/screenshots/customers.png) |

| Products | Poster Studio | Sign in |
|---|---|---|
| ![Products](docs/screenshots/products.png) | ![Poster Studio](docs/screenshots/poster.png) | ![Sign in](docs/screenshots/login.png) |

## Quality

| Gate | Status |
|---|---|
| Tests | ![tests](https://img.shields.io/badge/tests-251%20passing-brightgreen) `npm test` |
| Coverage | ![coverage](https://img.shields.io/badge/coverage-96%25%20services%20%C2%B7%2095%25%20controllers-brightgreen) `npm run test:coverage` |
| Lint | ![lint](https://img.shields.io/badge/eslint-0%20errors-brightgreen) `npm run lint` |
| Formatting | ![format](https://img.shields.io/badge/prettier-clean-brightgreen) `npm run format:check` |
| CI | [![CI](https://github.com/AhmedAli-06/marketmate-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/AhmedAli-06/marketmate-ai/actions/workflows/ci.yml) lint → tests → coverage → build |
| Accessibility | axe checks in every component test, skip link, focus-visible, labelled charts |

```bash
npm run verify   # lint + format check + tests + production build, exactly what CI runs
```

* [Testing](docs/TESTING.md) — what the suite covers and how to add a test.
* [Security](docs/SECURITY.md) — threat model and the controls that are actually implemented.
* [Performance](docs/PERFORMANCE.md) — budgets, code splitting, indexes and caching.

## Demo script (5 min)

1. **Growth Score** → login as demo. The dashboard opens on 58 / 100 and names the weakest area (Ad CTR, 0.97%).
2. **One Move** → read today's move → **Do it** opens the right tool prefilled. Come back and **Mark done**.
3. **Voice-to-Campaign** → Planner → speak or type “Diwali ke liye college students ko combo offer chahiye” → **Turn brief into a plan**.
4. **Offer Simulator** → drag discount / extra customers / ad spend. Point at profit, break-even and the margin warning.
5. **Poster Studio** → click a ready example (Cold Coffee or Brownie Sundae) → **Export PNG**. Show the QR points at the demo WhatsApp number.
6. **Analytics** → switch 30 / 90 days → KPIs and charts → open *Monsoon Combo Push* → **Analyze & improve**.
7. **Customers** → segments and revenue mix → **AI customer groups** → **Create campaign for this group**.
8. **WhatsApp kit / Weekly digest** → generate a message and a shareable week card.
9. **Business case** → pricing, benefits and competitor comparison.

## Scripts

| Command | What it does |
|---|---|
| `npm run setup` | Install root, server and client dependencies |
| `npm run dev` | Run API (:5000) and web (:5173) together |
| `npm run seed` | Reset the database and reseed demo data |
| `npm run build` | Build the client |
| `npm start` | Start the API only |

## Deploy on Vercel

The repo ships with `vercel.json` and `api/[[...path]].js`, so the same Express API runs as a Vercel function and the Vite client is served statically.

1. Import the repo at vercel.com/new (or run `vercel --prod`).
2. Add `GEMINI_API_KEY` in Project → Settings → Environment Variables (optional; without it every AI feature uses labelled fallbacks).
3. Add `JWT_SECRET` with a long random value for production.
4. Deploy. The demo seeds itself on first request.

> Vercel functions have a read-only filesystem apart from `/tmp`, so the demo database lives in `/tmp/marketmate.db` and reseeds on a cold start. That is fine for a hackathon demo; use a hosted database for persistent production data.

## Project layout

```
marketmate-ai/
  AGENTS.md
  docs/            governance + DESIGN.md
  server/
    src/           app, routes, controllers, services, models, seed
    data/          SQLite file (gitignored)
  client/
    src/           pages, components, api, hooks, context
```

## Limitations

- AI output quality depends on the Gemini key and quota; fallbacks are intentionally simple templates.
- Local Pulse festival dates for lunar calendars are approximations for 2026–2027.
- No real Instagram/WhatsApp API integration; WhatsApp links use click-to-chat.
- Single business per user, as per spec.
