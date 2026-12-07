# Tasks

Complete in order. Run and verify after every task. Tick here.

## Phase 0 — Setup and governance
- [ ] **T0.1** Init repo, folder layout from Section 3, `.gitignore`, root README stub.
- [ ] **T0.2** Create all governance files from Section 4 with the exact content given.
- [ ] **T0.3** Init `server` (express, sqlite, dotenv, cors, helmet, bcryptjs, jsonwebtoken, zod, express-rate-limit, morgan, @google/genai, nodemon). Init `client` (vite react, tailwind, react-router-dom, axios, recharts). Create `.env.example`.
- [ ] **T0.4** Server boots, connects to SQLite, `GET /api/health` returns ok. Error handler + asyncHandler in place.
  - *Accept:* `curl /api/health` → `{ok:true}`; bad route returns JSON 404.

## Phase 1 — Auth and business profile (Req 1)
- [ ] **T1.1** User model, register/login/me, JWT middleware, validation.
- [ ] **T1.2** Business model + GET/PUT `/business` (upsert).
- [ ] **T1.3** Client: AuthContext, Login/Register pages, protected routes, axios interceptor.
- [ ] **T1.4** Business profile page/form (all fields, platform multi-select, tone select) with onboarding redirect if no profile.
  - *Accept:* new user registers → forced to fill profile → profile persists after refresh.

## Phase 2 — Products
- [ ] **T2.1** Product model + CRUD routes.
- [ ] **T2.2** Client Products page: list, add/edit modal, delete confirm, empty state.
  - *Accept:* can add 3+ products with price and description.

## Phase 3 — AI service core
- [ ] **T3.1** `ai.service.js`: Gemini client, `callGemini(prompt)` with timeout, JSON-safe parse (strip fences, one retry), error mapping.
- [ ] **T3.2** Implement the five functions with templates from `docs/PROMPTS.md` and fallbacks. Add rate limit on `/api/ai/*`.
- [ ] **T3.3** Wire routes `/ai/content`, `/ai/campaigns`, `/ai/segments`, `/ai/offers`, `/ai/improvements` with validation.
  - *Accept:* each endpoint returns valid schema with API key; with key removed returns fallback with `source:"fallback"`.

## Phase 4 — Content generator (Req 2)
- [ ] **T4.1** Client Content Studio page: pick products, platform, goal, tone, variants → generate.
- [ ] **T4.2** Result cards with caption, hashtags, CTA, copy button, regenerate, "save to campaign".
  - *Accept:* generates 3 distinct captions per platform, copy works, loading + error states exist.

## Phase 5 — Campaign planner + offers (Req 3, 5)
- [ ] **T5.1** Campaign model + CRUD routes.
- [ ] **T5.2** Planner page, step flow: (1) goal + products + budget → (2) AI suggests 3 campaigns, user picks one → (3) offers recommended (Req 5), user picks → (4) generate content for chosen channels → (5) set dates, save.
- [ ] **T5.3** Campaigns list page with status badges, edit, mark active/completed, delete.
  - *Accept:* full flow produces a saved campaign containing offer and content; margin warning shown if offer breaks the 10% margin rule.

## Phase 6 — Customer segmentation (Req 4)
- [ ] **T6.1** Customer model, import endpoint (JSON/CSV text), segment computation per Section 6 rules, `/customers/segments`.
- [ ] **T6.2** Seed script: 60+ realistic customers per demo business (Section 9).
- [ ] **T6.3** Segmentation dashboard: segment cards (count, % of customers, % of revenue, avg spend), donut chart, customer table with segment filter, CSV import box.
- [ ] **T6.4** "AI customer groups" tab: calls `/ai/segments`, shows personas with channel and message angle, button "Create campaign for this group" (prefills planner).
  - *Accept:* dashboard numbers match a manual count of seed data; persona → planner prefill works.

## Phase 7 — Analytics (Req 6)
- [ ] **T7.1** Metric model, POST/GET metrics, manual entry form per campaign (date, impressions, reach, clicks, conversions, revenue, spend).
- [ ] **T7.2** `/analytics/overview` and `/analytics/timeseries` with math from Section 6.
- [ ] **T7.3** Analytics page: KPI cards (impressions, CTR, conversions, revenue, ROI), line chart over time, bar chart campaign comparison, per-campaign table, date filter.
  - *Accept:* KPIs match hand calculation on seed metrics; handles campaigns with zero metrics without NaN.

## Phase 8 — Improvement suggestions (Req 7)
- [ ] **T8.1** `/ai/improvements` pulls campaign + metrics, compares to benchmarks, saves ImprovementReport.
- [ ] **T8.2** UI on campaign detail: "Analyze & improve" button, summary, insights, actions with impact badges, report history.
  - *Accept:* output references real numbers from the campaign; works in fallback mode too.

## Phase 9 — Business case page
- [ ] **T9.1** `/business` page rendering Section 10 content (target customers, revenue model with pricing table, benefits, competitor comparison table, expansion roadmap).
  - *Accept:* all five required sections visible and readable on mobile.

## Phase 10 — Polish and delivery
- [ ] **T10.1** Dashboard home: quick stats, next-step prompts ("add product", "create first campaign"), recent campaigns.
- [ ] **T10.2** Consistent layout (sidebar/topbar), responsive check, empty/loading/error states everywhere, toast notifications.
- [ ] **T10.3** Seed script creates demo user `demo@marketmate.ai / Demo@1234` with business, products, campaigns, customers, metrics.
- [ ] **T10.4** README: overview, screenshots placeholder, setup steps, env vars, seed command, demo script, tech stack, limitations.
- [ ] **T10.5** Final pass: remove dead code, check no secrets, run through full demo script once, fix breakages.
  - *Accept:* fresh clone → `npm i` → seed → run → demo script completes with no errors.

## Phase 11 — Design system retrofit
- [ ] **T11.0** Create `docs/DESIGN.md`, install fonts, tokens, Tailwind config, base UI kit components (Section 4). Restyle auth, profile, products, campaigns, analytics, segments pages to match.
  - *Accept:* no hardcoded hex values outside tokens; Lighthouse accessibility ≥ 90; mobile layout verified at 375px.

## Phase 12 — Growth Score + One Move (F1)
- [ ] **T12.1** `services/growth.service.js`: compute sub-scores and total (weights: consistency 20, campaign activity 15, CTR 20, conversion 20, repeat rate 15, offer margin 10). Endpoint `GET /growth/score`.
- [ ] **T12.2** `POST /ai/one-move`: input weakest sub-score, upcoming Pulse event, profile → `{ title, why, minutes, impact, action: { type, prefill } }`. Fallback: rule-based map from weakest sub-score to action. Store daily move in `DailyMove` model (business, date, move, status).
- [ ] **T12.3** Client: Score ring + breakdown bars, One Move card with Do it / Swap / Done, streak counter.
  - *Accept:* score changes after adding metrics or campaigns; Do it opens the correct tool prefilled; one move per day persisted.

## Phase 13 — Offer Simulator (F3)
- [ ] **T13.1** Simulator page/modal with sliders, live Recharts area chart (profit vs extra customers), break-even marker, margin badge.
- [ ] **T13.2** "Open in simulator" button on every AI offer card and in planner step 3.
  - *Accept:* numbers match hand calculation; negative profit shows clear warning.

## Phase 14 — Local Pulse (F4)
- [ ] **T14.1** `server/src/seed/pulse.json` with 25+ occasions (date rules for current + next year, tags by business type). Endpoint `GET /pulse?days=45`.
- [ ] **T14.2** Dashboard timeline strip + "Plan campaign" action prefilling planner.
  - *Accept:* correct upcoming events relative to today; filtered by business type.

## Phase 15 — Poster Studio (F5)
- [ ] **T15.1** 4 poster templates as React components using brand color, logo, product, price, offer, CTA, QR (`qrcode.react`).
- [ ] **T15.2** Studio page: pick product + offer + template + language, live preview, Export PNG (`html-to-image`).
  - *Accept:* exported PNG is crisp (2x pixel ratio), text never overflows, works on mobile.

## Phase 16 — Voice-to-Campaign (F2)
- [ ] **T16.1** `useSpeech` hook (language selectable, handles unsupported browser, permission denied, interim results).
- [ ] **T16.2** `POST /ai/voice-brief` → structured brief; planner autofills; show transcript chip the user can edit.
  - *Accept:* Hinglish sentence yields a valid prefilled planner; typed fallback works.

## Phase 17 — WhatsApp toolkit + multilingual (F6, F7)
- [ ] **T17.1** Language param in AI content endpoints and prompts (en, hi, kn, ur, hinglish); UI language selector.
- [ ] **T17.2** WhatsApp broadcast generator + wa.me link + QR download + segment number list copy.
  - *Accept:* Kannada/Hindi output renders in correct script with the chosen font fallback; wa.me link opens a prefilled chat.

## Phase 18 — Digest + Coach (F8, F9) [optional]
- [ ] **T18.1** `POST /ai/weekly-digest` and shareable digest card.
- [ ] **T18.2** `POST /ai/coach` with data-grounded context and off-topic refusal; slide-over chat UI.

## Phase 19 — Final polish
- [ ] **T19.1** Update seed script so demo shows a Growth Score of ~58 with clear weak spots, upcoming Local Pulse event, a pending One Move, and 2 ready poster examples.
- [ ] **T19.2** Update README and demo script: lead with Growth Score → One Move → Voice-to-Campaign → Offer Simulator → Poster Studio → Analytics.
- [ ] **T19.3** Full pass against `docs/DESIGN.md` checklist (Section 4.12).

## Phase 20 — Engineering quality (submission scorecard)
- [x] **T20.1** Security pass: CSP + Permissions-Policy, explicit CORS allow-list, body cap, zod everywhere, HS256-only JWTs with issuer check, bcrypt 12 + timing-safe login, rate limiters, masked production errors, gzip.
  - *Accept:* `server/test/integration/security.test.js` passes (12 tests).
- [x] **T20.2** Performance pass: route-level code splitting + vendor chunks, immutable asset caching, composite indexes, WAL, TTL cache for growth/analytics with write invalidation, bounded list endpoints.
  - *Accept:* `npm run build` shows per-page chunks; `docs/PERFORMANCE.md` documents budgets and results.
- [x] **T20.3** Accessibility pass: skip link, focus-trapped Modal (Escape + focus return), assertive toasts, labelled charts, aria-invalid/aria-describedby, aria-pressed/expanded state.
  - *Accept:* axe assertions in every component test pass.
- [x] **T20.4** Automated test suite: Vitest (server Node + client jsdom), Supertest integration, Testing Library + jest-axe, deterministic DB teardown, single-fork pool.
  - *Accept:* `npm test` — 251 tests, 27 files, all green.
- [x] **T20.5** Tooling: ESLint flat config (react, hooks, jsx-a11y), Prettier, .editorconfig, `npm run verify`, GitHub Actions CI.
  - *Accept:* `npm run lint` and `npm run format:check` exit 0; CI runs lint → tests → coverage → build.
- [x] **T20.6** Docs: `docs/TESTING.md`, `docs/SECURITY.md`, `docs/PERFORMANCE.md`, README screenshots + quality table.
- [x] **T20.7** Phone pass (360–430 px): no horizontal page scroll on any route, sticky footer actions reachable above the bottom nav, safe-area padding, 32 px+ tap targets.
  - *Fix:* the dialog portal no longer depends on an exit animation (a cancelled exit used to leave the sheet stuck over the page); grid/flex children get `min-w-0` so charts and tables scroll inside their card instead of widening the page.
  - *Accept:* measured `scrollWidth === clientWidth` on all 14 routes at 390 px; Tools sheet closes on X, on scrim and on module choice.
