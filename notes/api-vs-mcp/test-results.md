# Our real test results

Source: [eval-log.md](../eval-log.md) and [build-progress.md](../build-progress.md), all from 15 Dec 2026. Everything here is "tested" unless marked otherwise. No new videos were made for this report.

**Read the speed rows with care.** The two sides ran different models (MiniMax H3 Lite on the API, Seedance 2.0 Mini on the MCP), because neither model exists on the other side. There are three API runs and one MCP run.

## Every video we made

| Video | Side | Model | Settings | Seconds to finish | Seconds of waiting per second of video | Cost |
|---|---|---|---|---|---|---|
| Step 3, script | API | `minimax/h3-lite/text-to-video` | 4 s, 480P | 79.4 | 19.9 | $0.10 |
| Step 4, app | API | `minimax/h3-lite/text-to-video` | 4 s, 480P | 161 | 40.3 | $0.10 |
| Step 7, app code called by a script | API | `minimax/h3-lite/image-to-video` | 4 s, 480P, one image | 135, plus 2.0 for the upload | 33.8 | $0.10 |
| Step 8, Claude Code | MCP | `seedance_2_0_mini` | 4 s, 480p, audio off | 72 | 18.0 | 2 credits |

- Waiting per second of video is calculated from the 4 s requested. The image-to-video file was really 4.46 s long.
- API dollars are estimates from the estimate endpoint. We did not check them against the console balance.
- The MCP charge is confirmed: the balance went from 280 to 278, and `transactions` shows −2.

## Side by side

| | API | MCP |
|---|---|---|
| Time to first video, from submit | 79 s | 72 s |
| Time to first video, from signup | not found (signup time not logged) | not found (signup time not logged) |
| Average seconds per video | 125 (3 videos) | 72 (1 video) |
| Calls to finish one video | 1 submit plus repeated status checks, and 1 optional free estimate. Exact number of checks: not found | 6: 1 model lookup, 1 cost check, 1 submit, 3 waits. Plus 1 Neon call to save the row |
| Extra calls for an image input | 2 (get an upload URL, then upload) | not tested |
| Videos that failed | 0 of 3 | 0 of 1 |
| Spent | $0.30 (estimated) | 2 credits, about $0.14 at $0.0704 per credit |

## Setup

| | API | MCP |
|---|---|---|
| Steps | 1. Create an API key in the console. 2. Put it in `.env.local`. 3. Write a small client. 4. Submit and poll | 1. Add the server to Claude Code. 2. Sign in through the browser. 3. Ask for a video |
| Minutes to the first video | 5 for step 3, including writing the client. The key was already in place | not found. The server was added by hand some time before 21:22, untimed |
| Minutes to a working app | 57 for steps 1 to 7: 6 + 3 + 5 + 12 + 8 + 9 + 14 | does not apply: there is no app to build |

## Errors and problems we hit

| Side | What happened | Effect |
|---|---|---|
| API | An invalid key returned `401` (a deliberate test) | Nothing created |
| API | Deleting a made-up request ID returned `404 {"detail":"Not found"}`. The docs do not show this case | None |
| API | Seedance 2.5 image-to-video docs show `output_format`, which the model's schema does not allow | Found by reading; we followed the schema |
| API | The estimate endpoint returns a price sentence, not a dollar amount, for most models (found for this report) | Our app shows "Cost unknown" for those models |
| API | The estimate endpoint returned `403 model_unavailable` for MAGI-2 (found for this report) | That model cannot be used with our key |
| MCP | `unknown model "minimax_h3_lite"`, twice | We had to use a different model |
| MCP | A bare `500` from the cost tool for `minimax_hailuo` at 512 and for `sam_3_video` | No quote |
| MCP | The video model list is about 108,000 characters, too big for one Claude Code result | We used search instead |
| MCP | The cost tool quoted Wan 3.0 at 1 s, below its 2 s minimum | A quote does not prove a request will run |
| MCP | `kling3_0_motion_control` gave a `422` when quoted with a clip but no `duration`, which its settings do not list (found for this report) | Worked once we added `duration` |

## Not tested

Cancelling a queued job, an empty balance, a failed or moderated job, the free tier, webhooks, and MCP media upload.
