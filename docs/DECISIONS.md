# Decisions log
Format: `YYYY-MM-DD | decision | reason`

2026-12-07 | Database: MongoDB → SQLite via built-in `node:sqlite` | No MongoDB server available on the target machine; zero-install file DB keeps the demo runnable with one command. Same document-style repositories, nested fields stored as JSON. Logged stack deviation per AGENTS.md.
2026-12-07 | Gemini SDK: `@google/generative-ai` → `@google/genai` | The original SDK is deprecated; the current official SDK is used with the same `GEMINI_MODEL` env contract.
2026-12-07 | Styling: Tailwind CSS 3.4 | Stable config-based theming needed for CSS-variable design tokens in docs/DESIGN.md.
2026-12-07 | Business model gains optional `whatsappNumber` | Feature F6 needs a real number for `wa.me` links and QR codes; no existing field could hold it.
2026-12-07 | Seeding auto-runs on first boot when the DB is empty | T10.3 demo must work from a fresh clone without a manual step; `npm run seed` still force-reseeds.
2026-12-07 | Local Pulse dates are a static JSON calendar for 2026-2027 | Feature F4 explicitly requires no external API; lunar festival dates are approximated per year and labelled as such.
2026-12-07 | Reports and daily moves stored as JSON columns | They are read whole, never queried by inner field; avoids extra tables.
