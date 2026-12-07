# Progress log
Format: `YYYY-MM-DD | task id | what was done`

2026-12-07 | T0.0 | Project scaffold, governance files, portable stack decision (SQLite).
2026-12-07 | T0.1–T0.4 | Repo layout, `.gitignore`, manifests; server boots, health route, JSON 404 and async error handler.
2026-12-07 | T1.1–T1.4 | JWT auth, business profile upsert, AuthContext, protected routes, login/register/onboarding/profile.
2026-12-07 | T2.1–T2.2 | Product CRUD routes and Products page with modal form, delete confirm, empty state.
2026-12-07 | T3.1–T3.3 | Gemini service, 10s timeout, safe JSON parse + one retry, fallbacks, rate limit, all AI routes.
2026-12-07 | T4.1–T4.2 | Content Studio: products, platform, goal, tone, variants, copy, regenerate, save to campaign.
2026-12-07 | T5.1–T5.3 | Campaign CRUD, 5-step planner with AI campaigns/offers, margin warning, campaigns list.
2026-12-07 | T6.1–T6.4 | CSV/JSON customer import, segment rules, 72-customer seed, segment dashboard, AI personas → planner prefill.
2026-12-07 | T7.1–T7.3 | Metric entry, analytics overview/timeseries, KPI strip, charts, campaign table, range filter.
2026-12-07 | T8.1–T8.2 | Improvement reports persisted with history; campaign detail Analyze & improve UI.
2026-12-07 | T9.1 | Business case page: target customers, pricing, benefits, competitor table, roadmap.
2026-12-07 | T10.1–T10.5 | Dashboard, responsive shell, loading/empty/error/toast states, demo seed, README, smoke pass.
2026-12-07 | T11.0 | Design tokens, fonts, Tailwind config, UI kit, restyled auth/shell and every page.
2026-12-07 | T12.1–T12.3 | Growth Score (six sub-scores), One Move persistence/swap/done, streak, ring and breakdown.
2026-12-07 | T13.1–T13.2 | Offer Simulator with live chart, break-even, margin warnings and planner/campaign links.
2026-12-07 | T14.1–T14.2 | 32-event Pulse calendar, dashboard timeline, type filtering, planner prefill.
2026-12-07 | T15.1–T15.2 | Four poster templates, Studio, language/offer controls, two ready examples, 2x PNG export.
2026-12-07 | T16.1–T16.2 | Voice hook, voice-brief endpoint with typed fallback, planner autofill and transcript chip.
2026-12-07 | T17.1–T17.2 | Multilingual AI content; WhatsApp broadcast, wa.me link, QR download, segment number list.
2026-12-07 | T18.1–T18.2 | Weekly digest card + PNG export; grounded Coach slide-over with off-topic refusal.
2026-12-07 | T19.1 | Seed tuned to Growth Score 58 with three clear weak spots, pending One Move, Pulse occasion and two poster presets.
2026-12-07 | T19.2 | README and demo script reordered around Growth Score → One Move → Voice → Simulator → Poster → Analytics.
2026-12-07 | T19.3 | Design QA and full route smoke: client build passes; all pages load with no page errors.
2026-12-07 | Deploy | Product photos, warm dark-mode palette, Vercel catch-all API function and live production deploy at https://marketmate-ai-two.vercel.app.
`2026-12-08` | T20.1 | Security hardening pass: helmet CSP, Permissions-Policy, explicit CORS allow-list, 100 kB body cap, zod validation on every route, HS256-only JWTs with issuer check, bcrypt cost 12 (+ timing-safe unknown-email path), global/auth/AI rate limiters, masked production errors, gzip.
`2026-12-08` | T20.2 | Performance pass: route-level code splitting + vendor chunks, immutable asset caching, composite DB indexes, WAL with synchronous=NORMAL, read-through TTL cache for growth/analytics with write invalidation, bounded list endpoints with paging headers.
`2026-12-08` | T20.3 | Accessibility pass: skip link, focus-trapped Modal with Escape + focus return, assertive toasts, labelled charts (role=img + aria-label), aria-invalid/aria-describedby on fields, aria-pressed/expanded state, axe assertions on every component test.
`2026-12-08` | T20.4 | Test suite: Vitest with server (Node) + client (jsdom) projects, Supertest integration tests and Testing Library/jest-axe component tests — 248 tests across 27 files, deterministic via global DB teardown and a single-fork pool.
`2026-12-08` | T20.5 | Tooling: ESLint flat config (react, hooks, jsx-a11y), Prettier, .editorconfig, `npm run verify` and a GitHub Actions CI workflow running lint, format, tests, coverage and build.
`2026-12-08` | T20.6 | Docs: TESTING.md, SECURITY.md, PERFORMANCE.md, README quality section with screenshots and badges.
`2026-12-08` | T20.7 | Phone pass: measured every route at 390 px and removed the horizontal page scroll (min-w-0 on cards, grids and chart wrappers), rebuilt the Modal as a bottom sheet with a sticky action footer inside the safe area, dropped the portal exit animation that could leave the Tools sheet stuck after Cancel, stopped the dialog effect from stealing focus on every render, and raised tap targets to 32 px+.
