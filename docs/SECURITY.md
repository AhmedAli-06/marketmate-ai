# Security

MarketMate AI handles an owner's account, their business profile and their customers' contact
details. This document describes the controls that are actually implemented, where they live, and
the trade-offs behind them.

## Reporting a problem

Open a private security advisory on the repository (Security → Advisories) or email the maintainer.
Please do not file a public issue for a vulnerability.

## Threat model

| Asset | Risk | Control |
|---|---|---|
| Account credentials | Credential stuffing, offline cracking | bcrypt (`cost 12` in production), no password ever returned by the API, generic "email or password is incorrect" |
| Session token | Theft, replay, forged claims | Short-lived JWT, HS256 only, issuer checked, secret ≥ 32 chars required in production |
| Tenant data | One business reading another's customers/campaigns | Every query is scoped by the authenticated `businessId`; ownership is re-checked on nested resources |
| AI endpoints | Cost abuse, prompt injection through product text | Auth required, dedicated 40 req/min limiter, zod-validated input, user text never becomes a system instruction |
| Browser surface | XSS, clickjacking, data leakage | Strict CSP, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, no `dangerouslySetInnerHTML` anywhere |

## Controls in place

### Authentication and sessions
* Passwords are hashed with **bcrypt** (12 rounds in production, 10 in development for speed).
* `POST /api/auth/login` always runs a bcrypt comparison — against a dummy hash when the email is
  unknown — so response time does not reveal whether an account exists.
* Tokens are signed with **HS256 only**, carry `iss: marketmate-ai` and `typ: access`, and are
  verified with an explicit algorithm allow-list (`server/src/middleware/auth.js`). `alg: none`
  and RS/HS confusion are therefore impossible.
* In production, a missing or short `JWT_SECRET` throws at boot instead of silently degrading
  (`server/src/config/env.js`). There is no fallback secret in production.

### Transport and browser hardening
* `helmet` sets HSTS (production), `X-Content-Type-Options: nosniff`, `Referrer-Policy`,
  `Cross-Origin-Resource-Policy`, and a **Content-Security-Policy** with
  `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `script-src 'self'`
  and `connect-src` limited to the known origins.
* `Permissions-Policy` disables camera, geolocation, payment and USB; the microphone stays
  available only for the same origin because voice-to-campaign needs it.
* `x-powered-by` is disabled, so the stack fingerprint is not advertised.
* `vercel.json` repeats the key headers for the static bundle (`X-Frame-Options`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`).

### CORS and CSRF
* The API accepts only an explicit allow-list of origins (`CLIENT_ORIGINS` plus the known local and
  production hosts). An unknown origin receives **no** CORS grant — it is not echoed back.
* The session lives in an `Authorization: Bearer` header, not a cookie, so a cross-site form post
  cannot ride an existing session. That keeps CSRF out of the threat model entirely.

### Input handling
* Every request body, query and route param is validated with **zod** before it reaches a
  controller (`server/src/middleware/validate.js`, `server/src/utils/schemas.js`,
  `server/src/utils/ai-schemas.js`). Validation failures return a 400 with a field-level message,
  never a stack trace.
* JSON bodies are capped at **100 kB**; larger payloads return 413.
* Malformed JSON returns 400, not 500.
* SQL is always parameterised through the model layer (`server/src/models/base.js`); user input is
  never interpolated into a statement. Sort/limit/offset values are coerced to safe integers.
* Objects are validated as plain objects, so `__proto__` payloads are rejected rather than
  merged.

### Rate limiting
* A global limiter (600 requests / 15 min per IP) protects the whole API.
* A dedicated limiter (25 attempts / 10 min) protects `/auth/login` and `/auth/register`.
* The AI limiter allows 40 requests per minute — enough for a real planning session, too low to
  burn a Gemini quota from one client.
* Limiters return JSON `429` responses with `RateLimit` headers, and `trust proxy` is set to a
  single hop so the client IP is read correctly behind Vercel.

### Logging and error responses
* Errors are logged server-side as `[error] METHOD url -> message`; the client only ever receives a
  safe message. In production unexpected errors collapse to "Something went wrong. Please try
  again." so internal details are not leaked.
* HTTP logs (`morgan`) run outside tests; request bodies and tokens are never logged.

### Secrets
* Keys live in `server/.env` only, which is gitignored; `server/.env.example` documents every
  variable with placeholder values.
* The Gemini key is used exclusively in `server/src/services/ai.service.js`. The browser never sees
  it and never calls Google directly.
* No secrets, tokens or database files are tracked in git.

## Operational notes

* The demo database lives in `/tmp` on Vercel because the function filesystem is read-only. It
  reseeds on a cold start; that is a demo trade-off, not a production data store.
* `npm audit` is worth running before a release; the dependency set is deliberately small
  (Express, helmet, cors, zod, bcryptjs, jsonwebtoken, compression, morgan, express-rate-limit).

## Known limitations (deliberate, documented)

* No refresh-token rotation: tokens last 7 days and the user signs in again afterwards.
* No email verification or password reset flow in this prototype.
* The rate limiter is per-instance in memory; a multi-region deployment would need a shared store.
* The demo account credentials are intentionally public so judges can try the product.
