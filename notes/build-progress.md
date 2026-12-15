# Build progress

One line per step: what works · minutes taken · what Anil must check by hand.

- **Step 1 (scaffold):** Next.js 16.5.1 + Tailwind 4 + shadcn (base-nova, neutral, dark) shell with "New take" card and empty gallery; lint/types/build pass · 6 min · open http://localhost:3000, check the two columns stack on a narrow window and the console has no errors.
- **Step 2 (database):** `generations` table (19 columns) migrated to the existing Neon project "takes" via `npm run db:migrate`; Neon MCP confirms the schema · 3 min · nothing to check in the browser; optionally open Neon console > Tables > generations.
- **Step 3 (Higgsfield client + first video):** `lib/higgsfield-core.ts` (submit/getStatus/cancel/remove/estimate, typed `HiggsfieldError`) + server-only `lib/higgsfield.ts`; `npm run hf:smoke` made one MiniMax H3 Lite 4 s 480P video, completed in 79 s, $0.10, row saved · 5 min · open the video URL in `notes/hf-smoke.json` and check it plays.
