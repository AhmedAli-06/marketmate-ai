# Decisions log
Format: `YYYY-MM-DD | decision | reason`

2026-12-07 | Database: MongoDB → SQLite via built-in `node:sqlite` | No MongoDB server available on the target machine; zero-install file DB keeps the demo runnable with one command. Same document-style repositories, nested fields stored as JSON. Logged stack deviation per AGENTS.md.
2026-12-07 | Gemini SDK: `@google/generative-ai` → `@google/genai` | The original SDK is deprecated; the current official SDK is used with the same `GEMINI_MODEL` env contract.
2026-12-07 | Styling: Tailwind CSS 3.4 | Stable config-based theming needed for CSS-variable design tokens in docs/DESIGN.md.
2026-12-07 | Business model gains optional `whatsappNumber` | Feature F6 needs a real number for `wa.me` links and QR codes; no existing field could hold it.
2026-12-07 | Seeding auto-runs on first boot when the DB is empty | T10.3 demo must work from a fresh clone without a manual step; `npm run seed` still force-reseeds.
2026-12-07 | Local Pulse dates are a static JSON calendar for 2026-2027 | Feature F4 explicitly requires no external API; lunar festival dates are approximated per year and labelled as such.
2026-12-07 | Reports and daily moves stored as JSON columns | They are read whole, never queried by inner field; avoids extra tables.
2026-12-07 | AI timeout 10s | Gemini 3.5 Flash often answers in 10–15s; a 10s cap keeps the demo moving and returns the labelled fallback instead of leaving the owner waiting.
2026-12-07 | One Move insert is race-safe | React StrictMode fires two dashboard requests; the unique daily-move row now returns the existing move instead of a 500.
2026-12-07 | Seed tuned to a Growth Score of 58 | The active campaign records 10 metric days at 1.5–1.8% CTR, leaving ad CTR, conversion and activity as visible weak spots for the demo narrative.
2026-12-07 | Poster Studio ships two ready presets | T19.1 asks for two poster examples; one-click presets set product, template and offer without adding a saved-poster model.
2026-12-07 | Client adds `html-to-image` and `qrcode.react` | Required by T15 for 2x PNG export and scannable QR codes; both are small, maintained and used only in Poster/WhatsApp pages.
2026-12-07 | Favicon is a local SVG brand mark | Removes the browser's 404 request for `/favicon.ico`; no binary asset or new dependency needed.
2026-12-07 | Vercel uses a catch-all API function and `/tmp` SQLite | `api/[[...path]].js` runs the existing Express app unchanged; Vercel's read-only filesystem forces the demo DB into `/tmp`, which reseeds on cold starts.
2026-12-07 | Dark mode re-tuned to warm charcoal | The old zinc palette read flat against the cream light theme; dark now uses warm layered surfaces, stronger hairlines, a brighter accent and a subtle radial wash.
2026-12-07 | Product photos are local Unsplash files | Demo products map by name to five optimised JPGs in `client/public/products`; custom products get a branded tile instead of a misleading stock photo.
