# Architecture

## Overview
React SPA (Vite) → Express REST API (/api) → SQLite via Node's built-in `node:sqlite` (file at `server/data/marketmate.db`). Express calls Gemini via ai.service.js. One command starts both.

> Stack note: the original brief locked MongoDB. No MongoDB server is available in the target environment, so the data layer was swapped to `node:sqlite` — same relational data model, zero install, portable demo. Logged in docs/DECISIONS.md.

## Request flow
Client (axios, JWT in Authorization header) → auth middleware → controller → service (business logic / AI) → repository/model → SQLite.

## Modules
- auth: register, login, me
- business: profile CRUD (one business per user)
- products: CRUD per business
- ai: caption/content, campaign suggestions, segments (personas), offers, improvements, one-move, voice brief, weekly digest, coach
- campaigns: CRUD, status, linked content
- customers: list, CSV/JSON import, segmentation
- analytics: metric entry, aggregates, charts data
- growth: score, daily one-move, streak
- pulse: local occasion calendar
- business-case: static data for /business page

## Data layer
`server/src/models/index.js` exposes small repositories over `node:sqlite`. Nested structures (platforms, content, offer, insights, actions) are JSON columns. IDs are UUIDs. Dates are ISO strings.

## AI layer
ai.service.js exposes: generateContent, suggestCampaigns, suggestSegments, recommendOffers, suggestImprovements, generateOneMove, parseVoiceBrief, generateDigest, coachReply. Each builds a prompt from docs/PROMPTS.md templates, calls Gemini, parses JSON, returns a typed result. Each has a deterministic fallback so the demo works if the API fails or quota hits.

## Security
bcrypt passwords, JWT 7d expiry, helmet, cors (client origin from env), express-rate-limit on /api/ai/*, input validation with zod, never log secrets.

## Env vars
PORT, DATABASE_PATH, JWT_SECRET, GEMINI_API_KEY, GEMINI_MODEL, CLIENT_ORIGIN
