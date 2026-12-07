# Conventions
- ES modules everywhere. async/await, no callbacks.
- Express: routes thin, controllers call services, services hold logic. Repositories only touch SQL.
- Response shape: success `{ ok: true, data }`, error `{ ok: false, error: "message" }` with correct HTTP codes.
- Central error handler middleware. Controllers use an asyncHandler wrapper.
- SQLite tables: timestamps as ISO strings, explicit required fields, indexes on business refs. JSON columns parsed in the repository.
- React: function components + hooks, one component per file, pages in /pages, shared UI in /components.
- API calls only through client/src/api/*.js.
- Loading, empty and error states for every data view.
- Tailwind only, no custom CSS files beyond index.css. Mobile-friendly layout.
- All UI follows docs/DESIGN.md tokens; no hardcoded hex outside tokens.
- Naming: camelCase vars, PascalCase components, kebab-case files for non-components.
- Commits: conventional commits.
- Comments only where logic is non-obvious.

## Testing
- Every feature ships with tests: a unit test for pure logic (services, utils, schemas) and an
  integration test for anything that touches the database or an HTTP route.
- Server tests live in `server/test/unit` (no I/O) and `server/test/integration` (through
  Supertest against the real app). Client tests sit next to the code as `*.test.jsx`.
- Tests own their data: register a fresh user with `uniqueEmail()`, never reuse another test's rows,
  and never touch the development database.
- Component tests finish with `expect(await axe(container)).toHaveNoViolations()`.
- Before committing, run `npm run verify` (lint, format check, tests, build) — CI runs the same
  commands on every push.

## Responsive layout
- Design for 360 px first, then let `sm`/`lg` add columns. If a layout only works on desktop it is a bug.
- Any grid or flex child that holds a table, chart or long word gets `min-w-0`; without it the child's
  intrinsic width pushes the whole page sideways.
- Wide tables scroll inside their own `min-w-0 overflow-x-auto` wrapper — never let the page scroll sideways.
- Charts live in a wrapper with an explicit height and `min-w-0 overflow-hidden`; `ResponsiveContainer`
  measures whatever box it is given, so the box must be constrained.
- Dialogs use `Modal`, which is a bottom sheet below `sm`, caps at `100dvh`, scrolls its body and keeps the
  action footer pinned above `env(safe-area-inset-bottom)`. Do not re-add an exit animation to its portal.
- Interactive targets are at least 32 px tall (44 px for primary actions); fixed bars clear the 64 px bottom
  nav plus the safe-area inset.
- After layout work, measure `documentElement.scrollWidth - clientWidth === 0` on every route at 390 px.

## Performance
- Anything that renders on first paint earns its bytes; heavy libraries go behind a lazy route.
- New query paths get an index in `server/src/config/db.js` and, if they aggregate, may use the
  read-through cache in `server/src/utils/cache.js` (invalidate on write).
- List endpoints accept `limit`/`offset` and report `X-Total-Count`.

## Security
- Validate every body, query and param with zod before it reaches a controller.
- Never interpolate user input into SQL; go through the models.
- Secrets only via `.env`; no key ever reaches the client bundle.
- Rate-limit anything expensive (auth, AI) through `server/src/middleware/rate-limit.js`.
