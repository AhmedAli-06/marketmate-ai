# AGENTS.md — rules for any AI agent working in this repo

## Mission
Build the MarketMate AI prototype per docs/TASKS.md. Nothing outside that scope.

## Workflow (every task)
1. Read docs/TASKS.md, pick the next unchecked task.
2. Read docs/ARCHITECTURE.md and docs/CONVENTIONS.md if touching new areas.
3. Implement only that task.
4. Run it (server boots, endpoint hit, page loads). Do not claim done without running.
5. Tick the task in docs/TASKS.md, add a one-line entry to docs/PROGRESS.md.
6. If you made a non-obvious choice, add it to docs/DECISIONS.md.
7. Commit: `type(scope): message` (feat, fix, chore, docs, refactor).

## Hard rules
- Stay inside the locked stack (see docs/ARCHITECTURE.md). Stack changes are logged in docs/DECISIONS.md.
- Never hardcode secrets. All keys via .env, keep .env.example updated.
- Never commit node_modules, .env or the SQLite data file.
- All Gemini calls go through server/src/services/ai.service.js only. Never call Gemini from the client.
- Every AI endpoint must validate input, handle API failure, and return a fallback or clear error. No unhandled promise rejections.
- Every AI response that must be structured is requested as JSON and parsed with a safe parser (strip code fences, try/catch, one retry).
- No placeholder lorem text in UI. Use seed data.
- Keep files small and single-purpose. No file over ~250 lines without reason.
- All UI must follow docs/DESIGN.md. No ad-hoc colors, fonts, or spacing.
- No new dependency without a line in docs/DECISIONS.md.
- Do not refactor finished, working code unless it blocks a task.
- Do not ask clarifying questions for things decided in these docs. Decide, log, move on.

## Definition of done (per task)
Runs without errors, matches the acceptance criteria in docs/TASKS.md, no console errors, code follows docs/CONVENTIONS.md, docs updated.

## When blocked
Log the blocker in docs/DECISIONS.md, take the simplest workaround that keeps the demo working, continue.
