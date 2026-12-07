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
2026-12-08 | Domain logic extracted into pure modules (`client/src/utils/simulator.js`) | The Offer Simulator maths is the highest-risk logic in the product; a pure function can be unit tested without rendering, and it stays usable anywhere the numbers are shown.
2026-12-08 | Rate limiting via express-rate-limit with a shared factory | One place defines the 429 JSON shape and headers, so auth, AI and global limits cannot drift apart. Limits are mirrored in `config.rateLimit` so tests and production share one source of truth.
2026-12-08 | Read-through TTL cache (20s) for the Growth Score and analytics overview | Those endpoints run six aggregate queries each and the dashboard polls them; a small in-process LRU removes the duplicate work without adding a dependency. Any write invalidates the business's entries immediately, so the UI stays truthful.
2026-12-08 | List endpoints paginate with `limit`/`offset` instead of returning everything | Maximum page size 500 keeps a single request bounded; `X-Total-Count` lets the client render paging without a second call.
2026-12-08 | Jest-axe assertions live in the component tests | One accessible-by-default check per component catches regressions in CI, which is stronger than a manual audit before submission.
2026-12-08 | `react-hooks/set-state-in-effect` is reported as a warning, not an error | Loading data on mount legitimately sets state inside an effect; the rule targets render loops, which the code does not have. Kept visible so it is not silently ignored.
2026-12-08 | Dialog mounts and unmounts without an exit animation | The panel renders in a portal; when a close overlapped a route change its `AnimatePresence` exit never finished, so the sheet stayed over the page and Cancel looked dead. Mount animation only keeps every close synchronous (covered by a test).
2026-12-08 | Cards and grid tracks use `min-w-0` on phones | Grid/flex children default to `min-width:auto`, so a wide table or chart pushed the whole page sideways. With `min-w-0` the overflow stays inside the card's own scroller and the page scrolls vertically only.
2026-12-08 | Dialogs become bottom sheets below `sm`, with a sticky action footer | On a phone the old centred dialog put Cancel/Save under the keyboard or past the fold. The sheet caps at `100dvh`, scrolls the body, and pins actions above `env(safe-area-inset-bottom)`.
2026-12-08 | No responsive test suite; the phone pass is verified by measurement | jsdom has no layout engine. The pass measures `scrollWidth - clientWidth` and footer positions in a 390 px iframe preview, which catches real overflow where a unit test cannot.
