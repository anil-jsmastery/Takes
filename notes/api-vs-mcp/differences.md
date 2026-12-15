# Other differences

Collected 15 Dec 2026. Sources are "our test", a docs URL, or "MCP tool". Docs paths are under `https://docs.higgsfield.ai/docs/`.

| Topic | API | MCP | Source |
|---|---|---|---|
| Auth | Server key in the header `Authorization: Key id:secret` | Browser sign-in, no key to handle | API: `authentication.md` and our test. MCP: our test |
| Billing | Pay as you go from a USD balance | Monthly plan credits | API: `help/faq.md`. MCP: our test (`transactions` shows 270 "Subscription Credits") |
| Top-up | Add funds in the console; they expire after one year | Credit packs of 500 to 4,000 for €30 to €230; they expire after 90 days | API: `concepts/billing-and-retention.md`. MCP: MCP tool (`show_plans_and_credits`) |
| Free tier | not found. The $15 business-email offer in our notes was never confirmed | A 3-day $0 Plus trial exists for eligible accounts and needs a card; ours is not eligible. We have 3 free Isekai generations | API: none. MCP: MCP tool (`show_plans_and_credits`, `balance`) |
| Seeing the balance | No balance endpoint documented; use the console | `balance` tool | Our test |
| Cost before you run | `POST /estimate/<model>`. In our test, most models return a price sentence instead of a number | `estimate_video_cost` gives exact credits, but some models need media first | Our test, both sides |
| Waiting for a job | Poll every 2 to 10 s, or receive a signed webhook | Repeated `jobs_wait` calls of up to 15 s each. No webhook tool in the list | API: `concepts/polling.md`, `how-to/webhooks.md`. MCP: our test and MCP tool |
| Concurrency | 2 at a time on a new account; 10 after adding $25, 20 after $100, 40 after $1,000 (funds added in the last 28 days) | Starter limit not found. One plan entry lists Plus as up to 6 videos at once, while another says unlimited | API: `https://open.higgsfield.ai/pricing`. MCP: MCP tool (`show_plans_and_credits`) |
| Queueing | Extra requests wait as `queued`. A full queue returns `429` with `Retry-After` | not found. Batch tools accept 1 to 12 jobs per call | API: `concepts/rate-limits.md`. MCP: MCP tool |
| Duplicate protection | `Idempotency-Key` header | not found | API: `concepts/errors.md`. MCP: none |
| Cancelling | Possible while queued | No general cancel tool for videos; only Ads Studio and GPU jobs have one | API: `concepts/requests.md`. MCP: MCP tool list |
| Error messages | HTTP codes with a `detail` field, and a documented error table | Plain sentences, often with a hint on what to call next. Sometimes a bare `500` | API: `concepts/errors.md`. MCP: our test |
| Refunds | `failed` and `nsfw` jobs are not charged | Policy not found. The `transactions` tool does list refunds | API: `concepts/billing-and-retention.md`. MCP: MCP tool |
| Keeping the output | 7 days after the job ends, or less if you ask. `expires_at` is returned | not found. Finished jobs return no expiry date | API: `enterprise/data-retention.md` and our test. MCP: our test |
| Deleting the output | `DELETE /requests/{id}` | No matching tool for a generation found | API: `enterprise/data-retention.md`. MCP: MCP tool list |
| Media upload | Get an upload URL, then `PUT` the file. A public URL also works. Uploads are deleted within 7 days | `media_upload`, `PUT`, then `media_confirm`, or `media_import_url`. Generation takes media IDs, not URLs | API: `concepts/file-uploads.md`, `enterprise/data-retention.md`, our test. MCP: MCP tool |
| Draft, then finalize | Seedance 2.5 and Kling 4.5 have a separate `finalize-draft` path | Same two models, through the `draft_job_id` setting | API: `https://dash.higgsfield.ai/models/<path>/llms.txt`. MCP: MCP tool (`models_explore`) |
| Audio in the video | `generate_audio` or `sound` setting on many models | Same | API: model `llms.txt` pages. MCP: MCP tool (`models_explore`) |
| Dubbing, voice change, lip-sync | Not in the video catalog | `dubbing`, `voice_change`, `sync_so`, `intone` | API: `https://open.higgsfield.ai/explore/video`. MCP: MCP tool |
| Music and speech | No audio models in the docs' catalog | 13 audio models | API: `models.md`. MCP: MCP tool |
| 3D | No 3D models in the docs' catalog | 42 3D models | API: `models.md`. MCP: MCP tool |
| Upscaling and cleanup | No video upscaler in the catalog | Bytedance and Topaz upscaling, deflicker, FPS boost, background removal | API: `https://open.higgsfield.ai/explore/video`. MCP: MCP tool |
| Ads | Image ads only (Ads Studio, product shots, graphic ads) | Video and image ads, plus Meta Ads and TikTok publishing tools | API: `https://open.higgsfield.ai/sitemap.xml`. MCP: MCP tool |
| Best place to use it | Inside your own app, from your server | Inside an AI agent such as Claude Code, for the signed-in person | API: `authentication.md` and our test. MCP: our test |
| Model names | One path per task: `alibaba/happy-wan/text-to-video` | One name with modes: `happy_wan`. Some names hide the product: `hf_mult_motion_control` is Genjutsu | Our test |
| Plan limits on models | Some models are "contact sales" (MAGI-2) | Some modes need a higher plan (Seedance 2.0 `std` needs Plus) | API: our test. MCP: MCP tool (`models_explore`) |
| Docs | Full public docs with a page per model | No official tool list found; we read the tools' own descriptions | Our test |

## Docs mismatches

Found for this report:

- **Estimate endpoint:** the docs show it returning `{"usd": "0.094"}`. For models with a written price description it returns `{"type": "description", "pricing_description": "..."}` and no `usd` (our test; `concepts/billing-and-retention.md`).
- **403 has a second meaning:** the errors page gives only "insufficient balance", but MAGI-2 returned `403 model_unavailable` (our test; `concepts/errors.md`).
- **The docs catalog is behind:** it lists 67 video entries, and the console has 97. Kling 4.0, Kling 4.5, Happy Wan, MiniMax H3 Lite and others are missing (`models/video-generation.md`).
- **The console catalog has a gap too:** MiniMax H3 is in the docs and can be estimated, but is not in the console catalog (our test).
- **The docs index does not link the model pages:** `llms.txt` sends you to the console instead.
- **Prices:** 21 of 97 model `llms.txt` pages say pricing is not available, while the console shows a price.
- **Retention:** the FAQ says "a minimum of 7 days from the time of creation"; the billing page says seven days after the request finishes (`help/faq.md`, `concepts/billing-and-retention.md`).
- **MCP:** `hf_mult_replace_object_flash` describes 720p or 1080p, but its options also include 4k (MCP tool).

Found earlier, details in [eval-log.md](../eval-log.md):

- **Seedance 2.5 image-to-video:** the docs example uses a field its schema rejects.
- **Credentials:** three different environment variable names across the docs.
- **402:** not documented anywhere.
