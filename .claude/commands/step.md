---
description: Run one build step from plan/
argument-hint: <step number, e.g. 3>
---

Read `CLAUDE.md`, then `plan/step-$ARGUMENTS.md`, and build exactly that step.

- Follow the money rules in CLAUDE.md. Ask before any paid generation and say the estimated cost.
- If the step needs a value in `.env.local`, stop and give Anil the exact line to add. Don't try to read or edit `.env.local`.
- If the plan conflicts with Higgsfield's docs, follow the docs and add a line about it to `notes/eval-log.md`.
- When done, run `npm run lint`, `npx tsc --noEmit` and `npm run build`. Then report:
  1. what you built
  2. which files changed
  3. what Anil must do by hand
  4. how Anil checks it in the browser
- Stop after this step.
