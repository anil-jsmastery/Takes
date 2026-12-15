# Higgsfield hands-on log

This log feeds the sponsor evaluation sheet. Fill it in as you build. Claude Code adds lines under "Docs and SDK notes".

## 1. Time to first working result

| Milestone | Clock time | Minutes from signup |
|---|---|---|
| Started Higgsfield signup | | 0 |
| API key created | | |
| First video via API script (step 3) | 20:46 (+0545), 15 Dec 2026 | (Anil: fill from signup time) |
| First video via API in the app (step 4) | 20:53 (+0545), 15 Dec 2026 | (Anil: fill from signup time) |
| MCP connected in Claude Code | | |
| First video via MCP (step 8) | | |
| First video via CLI (optional) | | |

## Generation timings and cost

| Take | Route | Model | Settings | Seconds to complete | Cost ($ or credits) |
|---|---|---|---|---|---|
| Step 3 smoke (script) | API | minimax/h3-lite/text-to-video | 4 s, 480P, default 16:9 | 79.4 (queued 0.3 s → in_progress 2.7 s → completed 78.9 s) | $0.10 (estimate endpoint; matches docs $0.025/s × 4) |
| Step 4 app take `db9e0988` | API (app server action + polling route) | minimax/h3-lite/text-to-video | 4 s, 480P, 16:9 | 161 (queued <4 s, then in_progress; measured by 3 s app polling) | $0.10 (estimate) |

## 2. Free tier

- Did signup ask for a card before the first call?
- Was the $15 business-email offer shown? Did it accept a gmail address?
- Could a free Higgsfield account connect the MCP? What happened when it tried to generate?
- The console showed one "API key" (copied as one value), not a separate ID and secret as the docs describe. The single value does contain a colon (`id:secret` format), so `Authorization: Key <value>` worked first time.
- Error returned on an empty balance (403, 402, or the request waits): not tested (it would need an empty balance). Docs say 403; the app shows "Not enough balance" for 402 and 403.
- What runs out first for a viewer:

## 3. Docs and SDK notes

### Smooth

- Estimate matches the page price at both resolutions (4 s: $0.10 at 480P, $0.16 at 768P); an invalid key gets 401 from both estimate and submit, and nothing is created.
- `POST /estimate/<model-path>` works and returned `{"usd": ...}` = $0.10 for MiniMax H3 Lite 4 s 480P, exactly the page's per-second price.
- Submit → status → completed in 3 calls; status JSON matched the model page's output schema (`video.url`, `status_url`, `cancel_url`). First call worked with no auth trouble.
- Completed status includes `expires_at` (7 days after completion), as the requests page says.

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
- **Docs gap:** no balance endpoint is documented, so the app can't show the remaining USD balance.

## API vs MCP

| | API (in the app) | MCP (Claude Code) |
|---|---|---|
| Setup time | | |
| Time to first video | | |
| Tool calls / requests to finish one video | | |
| Paid with | USD balance | Plan credits |
| Problems | | |

## 8. Surprises

- Build kit: `plan/step-1.md` scaffolds into `_app`, but `create-next-app` refuses it ("name cannot start with an underscore"); used `takes-scaffold`.
- Build kit: `BUILD.md` step 3 says add `HF_API_KEY_ID` / `HF_API_KEY_SECRET`; `CLAUDE.md` and the plan use one `HF_CREDENTIALS`. We use `HF_CREDENTIALS`.
- Next.js 16.5.1 scaffolds with `cacheComponents: true`, so every database read must sit inside `<Suspense>`.
- Same model and settings took 79 s (step 3) and 161 s (step 4): generation time roughly doubles between runs.
- First API video (step 3): 79 s end to end, almost all of it `in_progress`; queue wait was ~2 s.
-