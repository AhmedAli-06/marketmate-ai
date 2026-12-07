# MarketMate AI

**Your marketing, one move a day.**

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
cp server/.env.example server/.env
npm run dev
```

Open http://localhost:5173. On first boot the server creates `server/data/marketmate.db` and seeds the demo business if the database is empty.

Demo login: **demo@marketmate.ai** / **Demo@1234**

Optional — enable real Gemini output by putting a key in `server/.env`:

```
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-2.5-flash
```

Without a key every AI feature returns a labelled deterministic fallback, so the demo still runs.

## Scripts

| Command | What it does |
|---|---|
| `npm run setup` | Install root, server and client dependencies |
| `npm run dev` | Run API (:5000) and web (:5173) together |
| `npm run seed` | Reset the database and reseed demo data |
| `npm run build` | Build the client |
| `npm start` | Start the API only |

## Demo script (5 min)

1. **Login** as demo → Growth Score + Today's One Move on the dashboard.
2. **One Move** → Do it opens the right tool prefilled; mark Done to grow the streak.
3. **Local Pulse** → pick an upcoming occasion → Plan a campaign.
4. **Voice-to-Campaign** → speak or type a brief → planner autofills.
5. **Planner** → pick an AI campaign → pick an offer (margin warning) → generate content → save.
6. **Offer Simulator** → sliders show profit and break-even live.
7. **Poster Studio** → pick a template → Export PNG.
8. **Analytics** → KPIs, charts, per-campaign table → Analyze & improve.
9. **Business** page → revenue model and competitor comparison.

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
