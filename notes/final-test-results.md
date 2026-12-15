# Final test results: Higgsfield evaluation

Collected 16 Dec 2026, 00:19, from the Neon database, git log, project notes and plans. Nothing was generated for this file. All times are Nepal time (+05:45).

**In short:** 5 videos made, 0 failed. Spent $0.40 (estimated) on the API and 2 credits on the MCP. The first video finished 3 min 32 s after the first commit.

## 1. Time to first result

| Milestone | Time | Source |
|---|---|---|
| Higgsfield signup started | **Anil to add** | |
| Higgsfield API key created | **Anil to add** | |
| Neon project created | 15 Dec 2026, 20:12:11 | Neon project details |
| First commit (step 1) | 15 Dec 2026, 20:42:48 | git log |
| First take, `createdAt` | 15 Dec 2026, 20:45:01 | database |
| First take, `completedAt` | 15 Dec 2026, 20:46:20 | database |

- `createdAt` to `completedAt`: **79.0 s**.
- First commit to first finished video: **3 min 32 s**. Step 1 was built before that commit, so this is not the full build time.
- Neon project created to first finished video: 34 min 9 s.

## 2. Every take

All five are 4 s long at 480p.

| ID | Source | Model | Kind | Seconds, submit to completed | Cost | Status |
|---|---|---|---|---|---|---|
| `507b0326-8eec-4f54-8c38-c330418217b8` | api | `minimax/h3-lite/text-to-video` | text | 78.7 | $0.10 | completed |
| `db9e0988-bb04-4c02-9ff7-86cc6cbabaef` | api | `minimax/h3-lite/text-to-video` | text | 160.9 | $0.10 | completed |
| `d5c3cf36-8817-4256-81ce-b567013fb430` | api | `minimax/h3-lite/image-to-video` | image | 135.3 | $0.10 | completed |
| `462beda7-63f0-45d6-a1fb-0926a19cf1ca` | mcp | `seedance_2_0_mini` | text | 71.9 | 2 credits | completed |
| `bb2379c1-8d12-403b-b8ba-40374d0ffba1` | api | `minimax/h3-lite/text-to-video` | text | 279.7 | $0.10 | completed |

| Total | API | MCP | All |
|---|---|---|---|
| Videos made | 4 | 1 | 5 |
| Failed, blocked or canceled | 0 | 0 | 0 |
| Edits | 0 | 0 | 0 |
| Average seconds | 163.6 | 71.9 (one run) | 145.3 |
| Spent | $0.40 | 2 credits | $0.40 + 2 credits |

- **Dollars are estimates** from Higgsfield's estimate endpoint, not checked against the console balance.
- **The credits are confirmed:** the balance went from 280 to 278. They come from the notes, because the database has no credits column. At the report's $0.0704 per credit, 2 credits are about $0.14.
- **API times include our polling delay.** `completedAt` is when we noticed the video was done. For the first take, Higgsfield's expiry time suggests it finished about 9 s earlier; for the others, 0.3 to 2.4 s.
- **Don't compare API and MCP speed directly.** The models differ, and there is only one MCP run.
- **The count covers rows in the database now.** Test rows made with faked submits were deleted, as the build notes say.
- **No take has a Clerk user ID,** so no video has been made by a signed-in user yet.

## 3. Build effort

| Commit | Time | Minutes since previous commit | Step |
|---|---|---|---|
| `2af885a` | 15 Dec, 20:42:48 | first commit | step 1: Scaffold |
| `98d9139` | 20:43:58 | 1.2 | step 2: Database |
| `9db645f` | 20:46:56 | 3.0 | step 3: Higgsfield client + first video |
| `6a9613e` | 20:53:38 | 6.7 | step 4: Any video model, text-to-video first |
| `12a6c70` | 20:55:59 | 2.4 | step 5: Gallery from the database |
| `73e0cd2` | 20:58:13 | 2.2 | step 6: Cost check and safety |
| `3461a8e` | 21:01:10 | 3.0 | step 7: Media inputs |
| `10b5450` | 21:24:12 | 23.0 | step 8: MCP workflow |
| `b1c95a2` | 21:36:44 | 12.5 | step 7: image-to-video take |
| `0731adf` | 21:36:54 | 0.2 | step 8: MCP workflow |
| `ca7421e` | 21:56:39 | 19.8 | step 8: MCP video |
| `37c1aa4` | 23:22:14 | 85.6 | step 11: public landing + explore |
| `799ae07` | 23:30:31 | 8.3 | fix: price fallback for sentence estimates |
| `1afa1c1` | 23:46:54 | 16.4 (24.7 since step 11) | step 12: Clerk sign-in |
| `f7e12ba` | 23:50:38 | 3.7 | fix: cancel owner check + tidy |
| `e14184f` | 16 Dec, 00:07:10 | 16.5 (20.3 since step 12) | step 13: no limits + drag and drop |

| Phase | From | To | Total |
|---|---|---|---|
| Phase 1 (steps 1–8) | first commit, 20:42:48 | `ca7421e`, 21:56:39 | 1 h 14 min (**1.2 h**), or 1.3 h with the 6 min logged for step 1 |
| Phase 2 (steps 11–13) | end of phase 1, 21:56:39 | `e14184f`, 00:07:10 | 2 h 11 min (**2.2 h**) |
| Both | | | 3 h 24 min (**3.4 h**), or 3.5 h with step 1 |

- **These are clock times between commits,** so they include breaks and waiting.
- **Phase 2 is an upper limit.** It also contains the API vs MCP report, whose files were saved at 22:12. The start of step 11 was not logged. Step 11's commit to step 13's commit is 45 min.
- **The two records of steps 2–7 disagree.** The build notes add up to 51 min, but the commits span only 18 min. The files don't explain why, so don't quote either as exact effort.
- **Steps 9 and 10 were optional** (video storage and webhooks) and have no commits.

### Lines from `notes/build-progress.md`

Copied as written at the time. Some details changed later: step 13 removed the limits and the admin list.

- **Step 1 (scaffold):** Next.js 16.5.1 + Tailwind 4 + shadcn (base-nova, neutral, dark) shell with "New take" card and empty gallery; lint/types/build pass · 6 min · open http://localhost:3000, check the two columns stack on a narrow window and the console has no errors.
- **Step 2 (database):** `generations` table (19 columns) migrated to the existing Neon project "takes" via `npm run db:migrate`; Neon MCP confirms the schema · 3 min · nothing to check in the browser; optionally open Neon console > Tables > generations.
- **Step 3 (Higgsfield client + first video):** `lib/higgsfield-core.ts` (submit/getStatus/cancel/remove/estimate, typed `HiggsfieldError`) + server-only `lib/higgsfield.ts`; `npm run hf:smoke` made one MiniMax H3 Lite 4 s 480P video, completed in 79 s, $0.10, row saved · 5 min · open the video URL in `notes/hf-smoke.json` and check it plays.
- **Step 4 (any model, text-to-video):** 4 model files from docs pages (schemas copied by script), schema-driven form with Advanced JSON, `createTake` action (validates, refuses unknown fields), `/api/generations/[id]` polling route, current-take panel with `?take=` reload; one app take completed in 161 s, $0.10 · 12 min · in the browser: switch models and watch the fields change, toggle "Advanced: edit JSON", open `/?take=db9e0988-bb04-4c02-9ff7-86cc6cbabaef` and check the video plays.
- **Step 5 (gallery):** server-loaded gallery (24/page, newest first) with hover-play previews, status/source/kind badges, took/expiry, error text, per-card polling, detail dialog (prompt, input JSON, request ID, timestamps, copy URL, CDN link, Reuse settings, Delete with confirm) and "N takes · $X estimated" header; delete rules tested on fake rows (running refused, MCP DB-only, unknown request 404 treated as gone) · 8 min · hover a card to play it, open the dialog, try "Reuse settings"; don't delete the two real takes unless you want to (Delete also removes Higgsfield's copy).
- **Step 6 (cost and safety):** debounced cost preview ("≈ $0.10"), confirm dialog, daily limit (checked before any Higgsfield call), one idempotency key per click with a unique DB constraint, friendly error messages, Cancel while queued. Tested with no spend: limit 0.01 refused, a parallel double click made one row, a bad key showed "Wrong API key" · 9 min · in the browser: change duration/resolution and watch the price change; click Generate and check the dialog text, then Cancel (no spend). Cancel-while-queued wasn't tested live, because takes leave the queue within about 3 s.
- **Step 7 (media inputs):** `uploadFile` (generate-upload-url → PUT with all upload_headers), `uploadMedia` action (type + 50 MB checks), media picker for every *_url/*_urls field (file, pasted URL, finished take for video fields; uploads only after the confirm dialog; a failed upload stops the take), input thumbnails on cards, "Extend / Use as input" (none of the 4 current models has a video input, so it shows a toast saying so). Upload tested for free (PNG ok, txt refused, 51 MB refused). The image-to-video take was made later (next line) · 14 min · pick "MiniMax H3 Lite · image-to-video", choose a file for First frame, check the dialog says ≈ $0.10, then Cancel (no spend).
- **Step 7, image-to-video take: done.** `test-assets/start-frame.jpg` (853×1280) animated with `minimax/h3-lite/image-to-video`, 4 s, 480P, `aspect_ratio: auto`; completed in about 2 min 15 s, $0.10. Made by a script that called the app's own `uploadMedia`, `createTake` and `refreshTake`, so the form and confirm dialog weren't clicked · open `/?take=d5c3cf36-8817-4256-81ce-b567013fb430` and check the video plays and the card shows the input thumbnail.
- **Step 8 (MCP workflow):** one Seedance 2.0 Mini text-to-video (4 s, 480p, audio off, step 4 prompt) made through the Higgsfield MCP in 72 s for 2 credits, then saved with the Neon MCP as `source = 'mcp'`. The MCP doesn't offer MiniMax H3 Lite, so the model differs from the API takes. Tools are listed in `notes/higgsfield-mcp-tools.md` · open `/?take=462beda7-63f0-45d6-a1fb-0926a19cf1ca`, check the video plays and its card has the `MCP` badge.
- **Step 11 (public landing + explore):** `/` has the generator with prices and the versions strip, `/explore` lists finished videos, and the test bench moved to `/lab`. `createTake` checks the off switch, public caps, known price, per-visitor limit and site-wide limit. Guards, edits and "Load more" were tested with faked Higgsfield submits (rows deleted after); one real 4 s 480P take made on `/` took 280 s, $0.10. No edit model file yet, so no real edit was made · open `/?take=bb2379c1-8d12-403b-b8ba-40374d0ffba1`, then `/explore`, and play two cards.
- **Step 12 (Clerk sign-in):** `/sign-in`, `/sign-up`, header buttons, `userId` on new takes, and `/lab` only for `TAKES_ADMIN_EMAILS`. Direct signed-out calls to `createTake` (generate and edit) are refused with no Higgsfield call and no SQL; the same calls signed in reach the faked submit (rows deleted after). No real sign-in was done · sign up on `/`, check you come back to `/` and see the price, then open `/lab` with and without your email in `TAKES_ADMIN_EMAILS`.
- **Step 13 (no limits + drag and drop):** all money limits, the IP hashing and the admin list are gone; `/lab` is a 404 in a production build. Image fields take drag and drop, click and paste, and shrink big images in the browser (a 4000×6000 JPEG went from 10.3 MB to 95 KB at 853×1280). Tested signed out in Chrome on a production build, with no upload and no generation. The signed-in price and confirm dialog weren't clicked · sign in on `/`, drop a big image, check the price and the dialog, then Cancel.

## 4. Problems in steps 11–13

The notes keep no error log for these steps. This list comes from the plans, commits and code comments, so it may miss problems that were fixed before a commit.

| Step | Area | Problem | Fix |
|---|---|---|---|
| 11 | Higgsfield | The estimate endpoint returns a sentence, not a number, for Seedance 2.5. Step 11 refused models without a known price | `799ae07`: the app works out the price from the sentence, and uses prices in the model file as a backup. Unfamiliar sentences are not guessed |
| 11 | Higgsfield | A 4 s request came back as 4.46 s, which matters when an edit is billed for its input video | The price adds 0.5 s to the source video's length. Not tested with a real edit |
| 11 | Higgsfield | MCP takes have no expiry date | Explore treats them as expired 7 days after they were made |
| 11 | Higgsfield | The landing page take needed 280 s, against 79 s for the first video | No fix needed: the app submits, returns at once and polls |
| 11 | Limits | Several submits at the same moment could all pass the limits | Limits were checked again after saving the row. Removed in step 13 |
| 11 | Limits | Visitor limits relied on an IP header that can be faked behind some proxies | Accepted, with the site-wide cap as backup. Removed in step 13 |
| 12 | Clerk + Next.js | `/lab` could only answer 200 to non-admins, because the page had already started streaming | `proxy.ts` sent them to a real 404. Since step 13, `/lab` is a 404 in production |
| 12 | Clerk | `cancelTake` did not check who owned the take | `f7e12ba`: only the owner or an admin can cancel. Since step 13: the owner, or anyone running the app locally |
| 13 | Limits | Off switch, daily cap, visitor limit, size caps and admin list made the app complicated | All removed. Sign-in, the price and the confirm dialog stay. The Higgsfield balance is now the only spending stop |
| 13 | Uploads + Vercel | The app allowed 50 MB files, but Vercel refuses requests over 4.5 MB | The browser shrinks images to 1280 px, and files over 4 MB are refused. In a test, 10.3 MB became 95 KB. The 4 MB limit also applies to video and audio |
| 13 | Drag and drop | Transparent images would turn black when saved as JPEG | The image is drawn on a white background |
| 13 | Drag and drop | Text pasted from Word or Excel also carries a picture | In a text box, the text wins |

**Still not tested, according to the notes:** a real Clerk sign-in, the signed-in price and confirm dialog on `/`, a real edit (there is no edit model file yet), and canceling a queued job.

## 5. Partners used

| Partner | Used for | Result | Clash with Higgsfield |
|---|---|---|---|
| Neon | Postgres 18 database, one row per take | Worked. All 5 takes are saved, after 4 migrations | None found |
| Neon MCP | Checking the schema and saving the MCP take from Claude Code | Worked | None. It ran alongside the Higgsfield MCP. The MCP take has no expiry date because Higgsfield doesn't return one |
| Clerk | Sign-in before generating | Built. Signed-out calls were refused with nothing sent to Higgsfield. No real sign-in recorded | None found. A signed-in generation has not been tested for real |
| Next.js 16.5.1 | The app, server actions and polling route | Worked. Step 13 was tested on a local production build | None found. Videos take minutes, so the app never waits for one inside a request |
| Vercel | Planned host | **Deploy result not known.** The project has no Vercel link, git remote or deploy note | Vercel's 4.5 MB request limit affects uploads sent through the app. Handled in step 13, but not tested on Vercel |
| shadcn | Interface, plus Clerk's forms through Clerk's shadcn theme | Worked | None found |

## 6. New Higgsfield findings since the API vs MCP report

The report files were last saved at 22:12 on 15 Dec. Since then:

1. **Half of our model files get no dollar amount.** At 23:24 we ran the free estimate for all four: both MiniMax H3 Lite models returned a number, and both Seedance 2.5 models returned a sentence. The report had already found this in general; this is the exact count for our app.
2. **The price sentence is hard for code to read.** Seedance 2.5's rates are separated by semicolons, except for a comma before 4K. It also writes `4K`, while the model's schema uses `4k`.
3. **The number reply has undocumented fields.** It returned `type`, `credits`, `usd` and `discount`; the billing page shows only `usd`.
4. **Speed varies more than we thought.** Three text-to-video runs with the same model, length and resolution, but different prompts, took 79, 161 and 280 s. The slowest took 3.6 times as long as the fastest.

No new MCP findings were recorded after the report.

**Outdated in the notes:** `eval-log.md` says the app can't read a price from Seedance 2.5's sentence. That was true at 23:24 and was fixed at 23:30 in `799ae07`.
