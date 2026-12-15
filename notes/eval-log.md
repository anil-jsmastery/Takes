# Higgsfield hands-on log

This log feeds the sponsor evaluation sheet. Fill it in as you build. Claude Code adds lines under "Docs and SDK notes".

## 1. Time to first working result

| Milestone | Clock time | Minutes from signup |
|---|---|---|
| Started Higgsfield signup | | 0 |
| API key created | | |
| First video via API script (step 3) | 20:46 (+0545), 15 Dec 2026 | (Anil: fill from signup time) |
| First video via API in the app (step 4) | 20:53 (+0545), 15 Dec 2026 | (Anil: fill from signup time) |
| MCP connected in Claude Code | between 21:0x and 21:22 (+0545), 15 Dec 2026 (connected when checked at 21:22) | (Anil: fill from signup time) |
| First video via MCP (step 8) | 21:55 (+0545), 15 Dec 2026, with Seedance 2.0 Mini (MiniMax H3 Lite isn't offered over the MCP) | (Anil: fill from signup time) |
| First video via CLI (optional) | | |

## Generation timings and cost

| Take | Route | Model | Settings | Seconds to complete | Cost ($ or credits) |
|---|---|---|---|---|---|
| Step 3 smoke (script) | API | minimax/h3-lite/text-to-video | 4 s, 480P, default 16:9 | 79.4 (queued 0.3 s → in_progress 2.7 s → completed 78.9 s) | $0.10 (estimate endpoint; matches docs $0.025/s × 4) |
| Step 4 app take `db9e0988` | API (app server action + polling route) | minimax/h3-lite/text-to-video | 4 s, 480P, 16:9 | 161 (queued <4 s, then in_progress; measured by 3 s app polling) | $0.10 (estimate) |
| Step 7 image-to-video take `d5c3cf36` | API (script calling the app's server actions) | minimax/h3-lite/image-to-video | 4 s, 480P, aspect `auto`, one 248 KB JPG | 135 (queued until about 9 s, then in_progress; upload took 2.0 s before submit) | $0.10 (estimate) |
| Step 8 MCP take `462beda7` | MCP (Claude Code) | seedance_2_0_mini (text-to-video) | 4 s, 480p, 16:9, audio off | 72 (from the credit charge to the file's timestamp) | 2 credits |
| Step 11 landing page take `bb2379c1` | API (app, clicked through `/`) | minimax/h3-lite/text-to-video | 4 s, 480P, 16:9 | 280 | $0.10 (estimate) |

## 2. Free tier

- Did signup ask for a card before the first call?
- Was the $15 business-email offer shown? Did it accept a gmail address?
- Could a free Higgsfield account connect the MCP? What happened when it tried to generate?
  - 15 Dec 2026, 21:0x (+0545): the server isn't set up in the build session. `claude mcp get higgsfield` → `No MCP server named "higgsfield".` `claude mcp list` shows neon connected and no higgsfield entry. The step 8 MCP video is paused until it is added and signed in.
  - 15 Dec 2026, 21:22 (+0545): now connected (`https://mcp.higgsfield.ai/mcp`, HTTP, local scope). The account is on the `starter` plan with 280 credits, so this doesn't answer the free-account question.
  - No MCP video was made, because the approved model isn't in the MCP. `estimate_video_cost` with `model: "minimax_h3_lite"` → `Invalid request: unknown model "minimax_h3_lite". Use models_explore(action:'list') to see available models.` `models_explore` get → `Model not found: minimax_h3_lite`. `generate_video` was not called.
  - 15 Dec 2026, about 21:33 (+0545), second try: same exact error from `estimate_video_cost`, and `models_explore` search for "MiniMax H3 Lite" returned only `minimax_h3` and `minimax_h3_max` from MiniMax in its top 5. Balance still 280 credits. `generate_video` was not called.
- The console showed one "API key" (copied as one value), not a separate ID and secret as the docs describe. The single value does contain a colon (`id:secret` format), so `Authorization: Key <value>` worked first time.
- Error returned on an empty balance (403, 402, or the request waits): not tested (it would need an empty balance). Docs say 403; the app shows "Not enough balance" for 402 and 403.
- What runs out first for a viewer:

## 3. Docs and SDK notes

### Smooth

- Estimate matches the page price at both resolutions (4 s: $0.10 at 480P, $0.16 at 768P); an invalid key gets 401 from both estimate and submit, and nothing is created.
- `POST /estimate/<model-path>` works and returned `{"usd": ...}` = $0.10 for MiniMax H3 Lite 4 s 480P, exactly the page's per-second price.
- Submit → status → completed in 3 calls; status JSON matched the model page's output schema (`video.url`, `status_url`, `cancel_url`). First call worked with no auth trouble.
- Completed status includes `expires_at` (7 days after completion), as the requests page says.
- The first MCP generation worked first time. The quote (2 credits) matched the charge (280 → 278), and the finished MP4 was silent, as asked with `generate_audio: false`.
- Image-to-video worked first time with a 248 KB JPG uploaded through `/files/generate-upload-url`. `aspect_ratio: "auto"` followed the portrait photo: 853×1280 in, 480×736 out.

### Broken or missing

- **Docs mismatch (pricing):** MiniMax H3 Lite pages say "Public pricing information is not available for this model" at the top, then list prices ($0.025/s 480P, $0.04/s 768P) in section 5.
- **Docs mismatch (Seedance 2.5 image-to-video):** the JSON schema has `bitrate_mode` but no `output_format`; the parameter table and the "Submit and wait" examples use `output_format` and omit `bitrate_mode`. With `additionalProperties: false`, the documented example would get a 422. We follow the JSON schema.
- **Docs mismatch (credentials):** quickstart uses two env vars `HF_API_KEY_ID` + `HF_API_KEY_SECRET`; model pages use one `HF_CREDENTIALS` (TS) / `HF_KEY` (cURL); the console copies one value.
- **Docs mismatch (concurrency):** our notes said "20 requests at a time per key, full queue → 429". Rate-limits page: limits are per account and per model (shown in console); requests over the concurrency limit are accepted as `queued`, and only a full queue returns 429 (`account_queue_full`, nested `detail` object with `retry_after_seconds`).
- **Docs gap (402):** errors page lists 403 for insufficient balance; 402 is not documented anywhere. App treats both as "not enough balance".
- **Docs gap:** the requests page's completed-video example omits `expires_at`, but the real response has it, formatted `2026-12-22T15:01:11.257374+00:00` (microseconds, `+00:00`), unlike the image example's `...Z`.
- **Docs oddity:** the model pages' output schema lists `nsfw` and `canceled` under `PendingRequestStatus`, though both are terminal.
- We skipped the SDK's `uploadImage()` because of GitHub issue #11 (reported broken); plain `fetch` upload (`POST /files/generate-upload-url` → `PUT upload_url` with every `upload_headers` header) worked first time. The response gave `public_url` on `d3snorpfx4xhv8.cloudfront.net`, a different CDN host from video results (`d3u0tzju9qaucj`). The PUT needed `x-amz-tagging: retention=temporary` from `upload_headers`.
- **Docs gap (uploads):** the file-uploads page gives no size limit and doesn't say how long `retention=temporary` uploads are kept. The app caps files at 50 MB; no rejection seen for a 4.7 KB PNG.
- Estimate for image-to-video works with a placeholder image URL (`https://example.com/...`): $0.10, so the estimate doesn't fetch the image.
- **Docs gap (DELETE):** the docs say `DELETE /requests/{id}` returns 200 `{"status":"deleted"}` even when already deleted, but don't cover unknown IDs. A made-up ID returns `404 {"detail":"Not found"}`. The app treats 404 as "already gone". (The documented 409 for running requests wasn't tested, because it would need a paid running job.)
- **API/MCP mismatch (models):** `minimax/h3-lite/*` works on the API but is missing from the MCP's video list (72 entries, 15 Dec 2026). The MCP has `minimax_h3` (2K only), `minimax_h3_max` (5 s minimum) and `minimax_hailuo`. Model IDs also differ in style: `minimax/h3-lite/text-to-video` on the API, `minimax_h3_max` on the MCP.
- **MCP note:** `models_explore` list for video returns about 108,000 characters, too big for one Claude Code tool result; `search` is the practical way to find a model.
- **MCP bug (cost estimate):** `estimate_video_cost` returns a bare 500 for `minimax_hailuo` at resolution `512` with the default variant (the docs text says 2.3 doesn't support 512), where a validation message is expected; `sam_3_video` without media also gives a 500. It also quotes out-of-range input: Wan 3.0 at 1 s got a price, though its minimum is 2 s.
- **MCP gap (costs):** `models_explore` has no prices, so each model needs its own `estimate_video_cost` call, and many source-video tools can't be quoted without uploading a clip. Full list in `notes/higgsfield-mcp-models.md`.
- **MCP gap (expiry):** the finished job from `jobs_wait` has no expiry date, while the API returns `expires_at`. The MCP take's `expires_at` is empty in our database.
- **Docs gap (default framing):** the image-to-video page says output framing adapts to the keyframe, but `aspect_ratio` defaults to `16:9`. It doesn't say which wins when a portrait image is sent without `aspect_ratio`. We sent `auto`.
- **Docs gap (audio and length):** the H3 Lite pages never mention audio, and there is no audio parameter, but the image-to-video MP4 has an AAC audio track. The 4 s request returned 4.46 s of video.
- **Docs gap:** no balance endpoint is documented, so the app can't show the remaining USD balance.
- **Docs mismatch (estimate):** the billing page shows `{"usd": "0.094"}`, but most models return `{"type":"description","pricing_description":"..."}` with no `usd` (for example Seedance 2.5, Kling 3.0, Happy Wan). Only models without a written price description return a dollar amount. The app shows "Cost unknown" for the others.
- **Docs mismatch (403):** the errors page lists 403 only for insufficient balance, but the estimate endpoint returned `403 {"detail":"model_unavailable"}` for `sand/magi-2/text-to-video` ("contact sales"). The app would show "Not enough balance".
- **Docs mismatch (model catalog):** the docs list 67 video entries; the console catalog has 97. MiniMax H3 (`minimax/h3/*`) is the reverse: in the docs, missing from the console catalog. Full list in `notes/api-vs-mcp/api-models.md`.
- **Docs mismatch (retention):** the FAQ says at least 7 days from creation; the billing page says 7 days after the request finishes.
- **Correction (uploads):** upload retention is documented after all, on `enterprise/data-retention.md`: uploads are deleted within seven days. It just isn't on the file-uploads page.
- **MCP mismatch (Genjutsu Lite object swap):** the description says 720p or 1080p, but the options also list 4k.
- **MCP bug (motion control quote):** `kling3_0_motion_control` with a source clip gives a 422 for a missing `duration`, which `models_explore` doesn't list as a setting.
- **Docs mismatch (Happy Wan validation errors):** the Happy Wan video edit page says invalid or missing inputs return HTTP 400, while our notes from the general docs say 422. Not tested.
- **Estimate for an edit is a sentence, even with a real video:** `alibaba/happy-wan/video-edit` returned the same per-second rates (HTTP 200, no `usd`) for a placeholder URL and for a real 4 s take (16 Dec 2026), so the endpoint doesn't give a total for the clip. The app uses the rates in `models/happy-wan-edit.json`.

- **Docs gap (no llms.txt):** `minimax/h3/*` answers 404 on `dash.higgsfield.ai/models/<path>/llms.txt`. Its schema is only on the docs site, and that page has no price. The free estimate does: 2K at $0.13 per second, and $0.08 for each reference image after the fifth.
- **Docs gap (contact sales):** the three MAGI-2 `llms.txt` pages don't say that the model needs sales contact. Only the console page does, and the API with a 403.
- **Docs mismatch (Seedance 2.5 video extend):** the parameter table and all three code examples use `output_format`, but the page's input schema doesn't have it and refuses extra fields. The intro says "480p or 720p", while the schema and prices go up to 4k.
- **Docs mismatch (Kling 4.0 video edit):** the text says `resolution` must be 720p or 1080p, but the schema allows 4k and the pricing section has a 4K price.
- **Docs gap (Kling O3 4k):** `mode: "4k"` is allowed on three O3 models, but no page or estimate gives its price. The app shows "Price unknown" for it.
- **Docs bug (Kling Omni video reference):** the schema of `duration` contains a stray copy of the `mode` field.
- **Docs gap (elements):** the Kling `elements` field has no description: a list of strings on 3.0, O3 and Omni, a list of whole numbers on 4.0. The pages don't say where the IDs come from.
- **Docs inconsistency (schemas):** 52 of 98 input schemas don't set `additionalProperties: false`, so checking against the schema alone doesn't catch unknown fields. "At least one reference" is written in five ways (`anyOf`, `if/then`, `if/else`, `not`, nested `if/else`).
- **Docs inconsistency (prices):** about ten different layouts for the same kind of price (sentence, list, two tables, "USD 0.08/sec", tokens). A program needs a rule for each one. Only models without a written price return a dollar amount from the estimate.
- **Docs inconsistency (names):** "Happy Horse 1.0" and "HappyHorse 1.1"; "Kling 3.0 4k" and "Kling 3.0" for the 4K pair; the pro and std pages of motion control have the same title. Happy Horse and Kling 4.0 text-to-video are in the category `image2video`.
- **Docs mismatch (Restyle styles):** the page's example calls style `c2143317-…` "Cel-Shaded CG Anime"; the live preset list calls it "CG Anime" (21 styles, 16 Dec 2026).

- **Failed edit (unsupported size):** `kling-video/o3/video-edit` (`mode: std`) refused a MiniMax H3 Lite 480P video of 864×480, 4.46 s (16 Dec 2026, take `0ae8d640`). Accepted at submit, then `failed` about 5 s later: "The video dimensions or aspect ratio are not supported by this model. Resize the video and try again." Not charged, according to the billing docs (failed jobs are refunded); we didn't check the balance. The message names neither the limit nor the size it got.
- **Docs gap (input video size):** of the 19 edit models, only Genjutsu Object Swap states a frame size (at least 409,600 pixels, so 854×480). The other 18 pages say nothing about the input's width, height or aspect ratio, including Kling O3, which does refuse some. Table below.
- **Output size differs from the source's:** Happy Wan edited a 640×480 video (4:3) at `480p` and returned 752×560, 7.88 s from 8.00 s. MiniMax H3 Lite 480P is 864×480 for 16:9, while Seedance 2.0 Mini 480p is 864×496.

### Edit models: what they accept and which sizes they make

From the docs pages saved in `docs/higgsfield/`, 16 Dec 2026. "Unknown" means that the page doesn't say. No page states an allowed input aspect ratio.

| Model | Input size | Input length | Input file size | Output size choice |
|---|---|---|---|---|
| Happy Wan edit | Unknown; accepted 640×480 | Up to 45 s | Unknown | 480p, 720p, 1080p |
| Happy Wan extend | Unknown | Up to 45 s | Unknown | 480p, 720p, 1080p |
| Happy Wan Prime edit, extend | Unknown | Up to 45 s | Unknown | 480p, 720p, 1080p |
| Seedance 2.5 edit, extend | Unknown | Unknown | Unknown | 480p, 720p, 1080p, 4K |
| Kling O3 edit | Unknown; refused 864×480 | Unknown (billed for at most 15 s) | Unknown | `mode`: std (720p), pro (1080p), 4k |
| Kling Omni edit | Unknown | Unknown (billed for at most 10 s) | Unknown | `mode`: std (720p), pro (1080p) |
| Kling 4.0 edit | Unknown | Cut to 30 s | 2 GiB | 720p, 1080p, 4K |
| Kling 4.0 Flash edit | Unknown | 3 to 20 s in total, longer clips are cut to 20 s | Unknown | None: always 720p |
| Kling 2.6 and 3.0 motion control, Standard | Unknown | Unknown | Unknown | None: the price is for 720p |
| Kling 2.6 and 3.0 motion control, Pro | Unknown | Unknown | Unknown | None: the price is for 1080p |
| Genjutsu Light motion transfer, object swap | Unknown | Uses the first 15 s | Unknown | 480p, 720p, 1080p |
| Genjutsu motion transfer | Unknown | At least 4 s, cut to 30 s | Unknown | 480p, 720p, 1080p |
| Genjutsu object swap | At least 409,600 pixels | At least 4 s, cut to 30 s | Unknown | 480p, 720p, 1080p |
| Genjutsu restyle | Unknown | At least 4 s, cut to 30 s | 200 MiB | 480p, 720p, 1080p |

14 of the 19 offer a size choice; 5 don't (Kling 4.0 Flash and the four motion control models).

### Estimate endpoint, every model file

15 Dec 2026, 23:24 (+0545). One free `POST /estimate/<model-path>` per file in `models/`, with its `cheap` values, a short prompt and, for image-to-video, a placeholder image URL. Nothing was generated.

| Model | Settings | What came back | Could `estimate()` in `lib/higgsfield-core.ts` read a dollar amount? |
|---|---|---|---|
| `minimax/h3-lite/text-to-video` | 4 s, 480P | Number: `"usd":"0.100"` | Yes, $0.10 |
| `minimax/h3-lite/image-to-video` | 4 s, 480P | Number: `"usd":"0.100"` | Yes, $0.10 |
| `bytedance/seedance-2.5/text-to-video` | 4 s, 480p, audio off | Sentence: "Standard self-serve rates in USD per video second: 480p: $0.1177; 720p: $0.2647; 1080p: $0.6518, 4K: $1.1052. Total price = selected rate × output duration in seconds." | No, returns `null` |
| `bytedance/seedance-2.5/image-to-video` | 4 s, 480p, audio off | Sentence: same text as text-to-video | No, returns `null` |

**Count: 2 of 4 return a number, 2 of 4 return a sentence.** All four replied HTTP 200.

- `estimate()` reads only the `usd` field. The sentence does contain the rates: 4 s at 480p works out to 4 × $0.1177 = $0.4708, but a person or extra code has to do that sum.
- The number reply has fields the billing page doesn't show: `{"type":"estimate","credits":"1.600","usd":"0.100","discount":null}`.

## API vs MCP

| | API (in the app) | MCP (Claude Code) |
|---|---|---|
| Setup time | Not timed separately. First API video came 5 min into step 3, with the key already in place | Not timed. Added and signed in by hand, after 21:0x and before 21:22 |
| Time to first video | 79 s (script), 161 s (app); image-to-video later took 135 s | 72 s from submit to finished file (Seedance 2.0 Mini, 4 s, 480p), found by the third wait call within 79 s |
| Tool calls / requests to finish one video | 1 submit + repeated status polls (plus 1 free estimate) | 6 MCP calls: 1 model lookup, 1 cost check, 1 submit, 3 `jobs_wait` (15 s each at most, with a 10 s pause between, as the server asks). Plus 1 Neon call to save the row |
| Paid with | USD balance: $0.10 per 4 s 480P video, text or image input. Three videos, $0.30 in total | Plan credits: 2 for one 4 s 480p video (280 → 278) |
| Same model available? | Yes, `minimax/h3-lite/text-to-video` and `image-to-video` | No. We used `seedance_2_0_mini` instead. Closest MiniMax: `minimax_h3_max`, 5 s minimum, quoted at 7.5 credits for 5 s at 480p |
| Problems | Docs mismatches listed above. No failed generations in three | `unknown model "minimax_h3_lite"`, checked twice. Nothing broke with Seedance 2.0 Mini |

Read the speed and cost rows with care: the prompt, length and resolution setting match step 4, but the models differ (MiniMax H3 Lite on the API, Seedance 2.0 Mini on the MCP). There is only one MCP run, and credits aren't converted to dollars.

## 8. Surprises

- Build kit: `plan/step-1.md` scaffolds into `_app`, but `create-next-app` refuses it ("name cannot start with an underscore"); used `takes-scaffold`.
- Build kit: `BUILD.md` step 3 says add `HF_API_KEY_ID` / `HF_API_KEY_SECRET`; `CLAUDE.md` and the plan use one `HF_CREDENTIALS`. We use `HF_CREDENTIALS`.
- Next.js 16.5.1 scaffolds with `cacheComponents: true`, so every database read must sit inside `<Suspense>`.
- Same model and settings took 79 s (step 3) and 161 s (step 4): generation time roughly doubles between runs.
- First API video (step 3): 79 s end to end, almost all of it `in_progress`; queue wait was ~2 s.
-