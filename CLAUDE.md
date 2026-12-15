# Takes

Takes (working name) is a small app for testing Higgsfield video generation. It does **video generation only**, but it works with **any** Higgsfield video model and any kind of video: text-to-video, image-to-video, reference, edit, extend, motion transfer and so on.

- **Models:** each model is one file in `models/<slug>.json`, built from its docs page. The form is generated from the model's JSON schema, so never hard-code a model's fields in UI code.
- **All API video models:** `npm run models:sync` fetches every model's docs page and writes its `docs/higgsfield/` and `models/` files. `-- --offline` rebuilds the model files from the saved pages. Don't edit `models/*.json` by hand; change `scripts/model-page.ts` or `lib/price-text.ts` and sync again.
- **Checking them:** `npm run models:check` tests every model's form fields, sample input and live price. It is free: it only calls the estimate endpoint.
- **Adding one model:** Anil runs `/add-model <docs file>`.

Where each part runs:

- **In the app:** generate videos with the **Higgsfield API** (server key, pay-as-you-go balance).
- **In Claude Code:** generate the same video with the **Higgsfield MCP server** (browser sign-in, plan credits).
- **Everywhere:** every generation is saved as a row in **Neon Postgres** (free tier). Finished ones show on `/explore`, and `/lab` (local only) shows all of them.

It is also a hands-on test for a sponsor evaluation, so we record how long things take and what breaks.

## Build steps

Anil runs the build one step at a time with `/step N`. Each step's plan is in `plan/step-N.md`.

- Do **only** that step. Don't start the next one.
- When the step is done, run `npm run lint`, `npx tsc --noEmit` and `npm run build`, and fix what fails.
- Then stop and report:
  1. what you built
  2. which files changed
  3. what Anil must do by hand
  4. how Anil checks it in the browser
- Don't commit unless Anil asks.

## Stack (locked)

- **Next.js 16.5.1** (App Router, TypeScript, Tailwind CSS 4, ESLint). No `src/` folder; import alias `@/*`.
- **shadcn/ui** via `npx shadcn@4.24.1`.
- **Drizzle ORM 0.45.4** and **drizzle-kit 0.31.11**, with **@neondatabase/serverless 1.2.2**.
- **mp4box 2.6.0** reads a finished video's real size and length.
- **zod 4.6.7** and **tsx 4.23.16**.
- **Clerk** for sign-in: **@clerk/nextjs 7.15.1**, with **@clerk/ui 1.47.6** for the shadcn theme.
- Higgsfield: plain `fetch`. Don't use `@higgsfield/client`; the reasons are below.
- **Node 22.9 or newer**, which scripts need for `--env-file-if-exists`.

Further rules:

- **Use npm only.** Never pnpm, yarn or bun. Never create another lockfile.
- After every install, pin exact versions in `package.json`: no `^` or `~`.

## Secrets and env

- `.env.local` holds:
  - `DATABASE_URL`
  - `HF_CREDENTIALS`: the key from the console's "Copy API key" (format `id:secret`)
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`: from the Clerk dashboard. The secret key is server-only
- You can't read or edit `.env.local`. When a step needs a new value, tell Anil the exact line to add.
- Keep `.env.example` up to date with names only, no values. `.gitignore` must ignore `.env*` but keep `!.env.example`.
- The Higgsfield key is **server-only**:
  - Keep the API calls in `lib/higgsfield-core.ts`. It is plain TypeScript, so scripts can use it.
  - Re-export them from `lib/higgsfield.ts`, which starts with `import "server-only"`.
  - App code imports `lib/higgsfield.ts`. Scripts import the core file, because `server-only` throws outside Next.js.
  - Never use a `NEXT_PUBLIC_` name for the key.
  - Never log or return it.
- Scripts load env this way, which also works where no `.env.local` exists:

  ```
  node --env-file-if-exists=.env.local --import tsx scripts/<name>.ts
  ```

## Higgsfield API: source of truth

Read the official Markdown docs before writing any Higgsfield code:

- Index: https://docs.higgsfield.ai/docs/llms.txt. Use the `/docs/` one, not the old root `/llms.txt`.
- Quickstart: https://docs.higgsfield.ai/docs/quickstart.md
- Auth: https://docs.higgsfield.ai/docs/authentication.md
- Requests and lifecycle: https://docs.higgsfield.ai/docs/concepts/requests.md
- Polling: https://docs.higgsfield.ai/docs/concepts/polling.md
- Billing and the cost estimate: https://docs.higgsfield.ai/docs/concepts/billing-and-retention.md
- Errors: https://docs.higgsfield.ai/docs/concepts/errors.md
- File uploads: https://docs.higgsfield.ai/docs/concepts/file-uploads.md
- Model pages: `https://dash.higgsfield.ai/models/<path>/llms.txt`, saved in `docs/higgsfield/` by `npm run models:sync`. Each one becomes `models/<slug>.json`. Read the page for a model before you use it.

What we already know (verify against the docs; if the docs differ, follow the docs and note it):

- **Base URL and auth:** base `https://api.higgsfield.ai`. Header `Authorization: Key <KEY_ID>:<KEY_SECRET>`. It is **not** Bearer. Old tutorials that show `Bearer` and `/v1/generations` are outdated; ignore them. The console's "Copy API key" gives one value for `HF_CREDENTIALS`.
- **Submit:** `POST https://api.higgsfield.ai/<model-path>` with a JSON body of that model's inputs.
  - Send an `Idempotency-Key` header with a new uuid on every submit.
  - The reply has `status`, `request_id`, `status_url` and `cancel_url`.
- **Status:** `GET /requests/{request_id}/status`.
  - Waiting: `queued`, `in_progress`.
  - Final: `completed`, `failed`, `nsfw` (blocked by moderation), `canceled`.
  - When completed, the reply has `video.url`, `images[].url` or audio, plus `expires_at`.
- **Cancel:** `POST /requests/{id}/cancel` works only while queued.
- **Delete:** `DELETE /requests/{id}` removes Higgsfield's copy.
- **Expiry:** outputs are kept about **7 days** after finishing. Save `expires_at` and show it.
- **Parameters:** they differ per model. Unknown fields are **rejected with 422**, so send only the fields listed on that model's page.
- **Billing:** `failed` and `nsfw` jobs are refunded.
- **Concurrency:** 20 requests at a time per key. A full queue returns `429` with `Retry-After`.
- **Why plain fetch instead of the SDK:** `@higgsfield/client` 0.2.6 has a README that disagrees with the docs about the return shape, and its `uploadImage()` is reported broken (GitHub issue #11). Plain `fetch` also shows viewers the three calls (submit, poll, fetch result) clearly.

When you find a Higgsfield docs gap, a mismatch or a bug, add one line under "Docs and SDK notes" in `notes/eval-log.md`. Anil needs these for the sponsor report.

## Money rules (every generation costs real money)

- **Never** run a generation without asking Anil first and telling him the estimated cost. That covers a script, a curl call, an MCP tool, or clicking Generate in a browser.
- While testing, use the cheapest settings:
  - model: MiniMax H3 Lite (`minimax/h3-lite/text-to-video`), or the model's `cheap` values when another model is being tested
  - shortest duration, lowest resolution, audio off
- **Never** auto-retry a paid submit. After a network error or a 5xx, resend once with the **same** `Idempotency-Key`.
- The app itself has no spending limit. The Higgsfield balance is the only stop.

## Long jobs

Never wait for a video inside a server request or server action, because videos take minutes. Use this flow instead:

1. Submit.
2. Save `request_id` and `status_url` to the database.
3. Return right away.
4. The browser polls our own route `/api/generations/[id]`. That route asks Higgsfield for the status and updates the row.

## Database

- Drizzle schema in `db/schema.ts`, client in `db/index.ts`, migrations in `drizzle/`.
- Migrate with `npm run db:migrate`.
- `videoWidth`, `videoHeight`, `videoSeconds` and `videoBytes` are read from the video file's header when a take completes (`lib/video-file.ts`, mp4box). `npm run videos:measure` fills them in for takes without them, such as MCP takes.
- The Neon MCP server (`neon`) is available in this Claude Code session. Use it to create the project and to check tables.

## App rules

- **Viewing is public, generating needs sign-in (Clerk).**
  - Public: `/`, `/explore` (and its "Load more" action), `/sign-in`, `/sign-up`, and `/api/explore` if we ever add it.
  - Signed-out visitors on `/` see the generator, but Generate and Edit say "Sign in to generate" and open sign-in, then return to `/`.
  - Generating and editing always need a signed-in user. There is no switch for this. `createTake` checks it on the server before anything else: before any price check, database call or Higgsfield call. `uploadMedia` and `estimateTake` check it first too. Never rely on `proxy.ts` or the UI for this.
  - Every new take saves the Clerk user id in `userId`. Older takes, and MCP and CLI takes, have null. Never send `userId` to the browser.
  - Auth helpers live in `lib/auth.ts`. `proxy.ts` only runs Clerk, so the session can be read.
- **Pages:** `/` is the landing page with the one-panel generator, `/explore` is the public list of finished videos, `/lab` is the old test bench (gallery and JSON editor), and `/sign-in` and `/sign-up` are Clerk's forms. `/lab` works only under `npm run dev`; a deployed app answers 404.
- **No video storage.** We keep Higgsfield's result URL in the database. Videos expire after about 7 days (`expiresAt`), and Explore hides expired ones.
- **One-panel generator (`components/generator.tsx`):** one card on `/`, in this order on every screen size: player, versions strip, "Edit this video", "Start new", model menu, form.
  - The player (`components/player.tsx`) is the only place for the placeholder, the progress, the video and errors.
  - Two modes. Create mode's searchable menu lists only Create models. Edit mode's lists only edit models, grouped by what they do (`EDIT_GROUPS` in `lib/kinds.ts`).
  - Edit mode starts only with "Edit this video" (`components/edit-start.tsx`), which shows when a finished video is on top and selects `DEFAULT_EDIT_MODEL`. "← Back to create" and the chip's × go back. Never show edit models outside edit mode.
  - Under the price, edit mode says whether the input video is billed too (`billsInputVideo` in `lib/price-math.ts`). It isn't for every model.
  - The menu's tags say what a model needs from you (`modelTags` in `lib/start-image.ts`).
  - A model with an `access` note gets `"hidden": true` from the sync: it isn't in the menus on `/` and `/lab`, and the server refuses it. Its file stays, so old takes keep their model name. A hidden model stays hidden until `hidden` is deleted from its file.
  - A model with no known price is disabled in the menu, with the reason on hover.
  - The page opens with `DEFAULT_MODEL` (`lib/kinds.ts`), MiniMax H3 Lite text-to-video.
  - Edit mode checks the video on top against each edit model (`videoFit` in `lib/video-fit.ts`): one that can't use it is greyed out with the reason, and one whose docs don't say which sizes it takes is noted "May not accept this video size". `prepareTake` refuses the first kind on the server too.
  - The limits are `inputVideo` in the model files, read from the docs pages by `scripts/input-limits.ts`. Sizes that a model refused or accepted in real use go in `SEEN` there; then run the sync.
  - An edit's output size (`components/output-size.tsx`, `lib/output-size.ts`) is right under the prompt, never in "More settings", and starts at the cheapest.
  - A failed edit says "Failed" in the versions strip, with the reason on hover. On top, it offers "Try with Happy Wan" (only when that fits and isn't the model that failed).
  - The form, the button ("Generate" or "Edit video") and the confirm dialog follow the selected model.
  - Generate and "Edit video" are never greyed out, except while a submit is in progress. What is missing is worked out on click (`checkBeforeConfirm`): an image-to-video model with only a prompt switches to its text-to-video version, and a text-to-video model with an image switches to its image-to-video version; anything else shows one message under the button, sometimes with a button that fixes it. `lib/needs.ts` reads what is missing from the schema's own rules.
  - Only one message shows near the button at a time.
  - Never show raw field names on `/`: `lib/labels.ts` has the plain labels, for the form, its hints and errors. `/lab` shows the raw names.
  - Reference models start with a one-line description, then their files, then the prompt. "Needs a file" in the menu follows the schema.
  - An edit always applies to the video on top. The edit model's video field is filled in by us and not shown, and its extra video fields are left out, because the server takes one input video.
  - Other models with a video field get a "Use the video on top" switch (`components/video-on-top.tsx`).
  - Never switch the model automatically when a video finishes. Only the menu, "Edit this video", "← Back to create", the chip's ×, "Start new" and the start image change it.
  - "Start from an image" is always shown for Create models (`components/start-image.tsx`, `lib/start-image.ts`). Adding an image to a text-to-video model switches to its image-to-video version; removing it switches back.
  - Ratios and short lists are chips (`components/option-chips.tsx`), the duration is a slider. Both are built from the schema.
  - The player and the Explore cards take the video's own shape, at most 70% of the screen high (`lib/aspect.ts`). Explore is a masonry, newest first from left to right (`components/explore-grid.tsx`). It doesn't use CSS `columns`, because Safari's engine leaves videos in the later columns blank.
- **The page must always scroll.** Never lock it: in `components/ui/`, Select uses `modal={false}` and `alignItemWithTrigger={false}`, and Dialog uses `modal="trap-focus"`. Keep these when a component is added again with shadcn. Lists open inside the form (`components/ui/in-flow.tsx`), so they don't cover the next field's label.
- **Sticky header:** its height is `--header-height` in `globals.css`, which also sets `scroll-padding-top`.
  - Placeholders are fainter and italic (set in `components/ui/`), so they don't look like typed text.
- **Edits:** an edit is a new take. Its `parentId` is the edited take, and that take's `resultUrl` is the video input.
- **No money limits** (removed in step 13): no off switch, daily cap, visitor limit, or cap on duration and resolution. Anyone signed in can use everything the model's schema allows.
- `createTake` in `app/actions.ts` is the only way to submit. After the sign-in check, it checks on the server, from any page:
  - The input matches the model's schema, and has no fields that the schema doesn't list.
  - A video input is one of our own finished takes. It becomes the edit's parent, and its length decides the price.
- **Price:** shown before Generate and again in the confirm dialog. Until it is known, the form says "Price shown before you confirm", and the dialog's own button waits for it. It is the free estimate (a dollar amount, or the rates in its text), or the `pricing` in the model file. `lib/price-text.ts` reads the text, for the estimate and for the docs page; a text it can't read for certain gives no price. `lib/price-math.ts` does the sum. When certain settings have no known price (such as Kling O3 in 4k), show "Price unknown" and still allow it; `estimatedUsd` is then null.
- Every refusal says why, in words a visitor understands.
- **Images:** every image field takes a file by drag and drop, click or paste (`components/drop-zone.tsx`). Only JPEG, PNG and WebP.
  - The browser shrinks an image whose longest side is over 1280 px to 1280 px, as a JPEG at 80% quality (`lib/shrink-image.ts`). Smaller images stay as they are.
  - No upload may be over 4 MB after that, because Vercel refuses requests over 4.5 MB. `uploadMedia` checks type and size again.
- **Canceling** a queued take is only for its owner (same `userId`). Under `npm run dev`, any take can be canceled. `cancelTake` checks this on the server.
- **Deleting** takes works only under `npm run dev`, so visitors can't delete anything.
- Keep files small and code beginner-readable.
- Use Server Components and server actions, plus one route handler for polling.
- Show every status clearly: `submitting`, `queued`, `in_progress`, `completed`, `failed`, `nsfw`, `canceled`, `error`.