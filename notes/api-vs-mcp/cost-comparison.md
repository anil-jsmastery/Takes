# Cost comparison: API and MCP

Made 15 Dec 2026 for every model in "On both" in [model-matching.md](model-matching.md). Nothing was generated.

**Result at the Starter rate: the API is cheaper for 26 of 28 models and the MCP for 2.** The gap runs from 3% to 62%, and it is 5% or less for five models. This holds only if you use all 270 credits. Every unused credit makes the MCP dearer.

## How to read it

- Same settings on both sides: 5 s, the lowest resolution both accept, audio off where there is a switch. Exceptions are in bold.
- **MCP credits** are all "from MCP tool" (`estimate_video_cost`).
- **MCP in USD** is calculated: credits × $19 / 270 = $0.0704 per credit.
- **API USD** is "tested" where the estimate endpoint returned a dollar amount. Otherwise it is "from docs": the listed price per second × seconds.
- **Cheaper by** is the saving compared with the dearer side.
- "?" marks an uncertain match, so treat that row with care.

| Model | Settings | API USD | API label | MCP credits | MCP in USD | Cheaper | Cheaper by |
|---|---|---|---|---|---|---|---|
| Happy Wan | 5 s, 480p, audio off | $0.250 | from docs | 5 | $0.352 | API | 29% |
| Happy Wan Prime | 5 s, 480p, audio off | $0.340 | from docs | 7.5 | $0.528 | API | 36% |
| Wan 3.0 | 5 s, 480p, audio off | $0.188 | from docs | 3.75 | $0.264 | API | 29% |
| Wan 3.0 Prime | 5 s, 480p, audio off | $0.255 | from docs | 6.25 | $0.440 | API | 42% |
| Wan 2.7 | 5 s, 720p, no audio switch | $0.375 | from docs | 7.5 | $0.528 | API | 29% |
| Wan 2.6 | 5 s, 720p, no audio switch | $0.376 | from docs | 7.5 | $0.528 | API | 29% |
| Happy Horse 1.0 or 1.1 ? | 5 s, 720p, no audio switch (both versions cost the same) | $0.700 | tested (estimate endpoint) | 12.5 | $0.880 | API | 20% |
| Seedance 2.0 | 5 s, 480p, audio off, MCP `std` mode | $0.402 | from docs | 15 | $1.056 | API | 62% |
| Seedance 2.5 | 5 s, 480p, audio off (a draft on the MCP) | $0.589 | from docs | 15 | $1.056 | API | 44% |
| Kling 4.5 Preview | 5 s, 480p draft, no audio switch | $0.245 | from docs | 5 | $0.352 | API | 30% |
| Kling 4.0 | 5 s, 720p, no audio switch | $0.629 | from docs | 12.5 | $0.880 | API | 29% |
| Kling 4.0 Flash | 5 s, 720p, no audio switch | $0.470 | tested (estimate endpoint) | 7.5 | $0.528 | API | 11% |
| Kling 3.0 | 5 s, std (720p), sound off | $0.357 | from docs | 7.5 | $0.528 | API | 32% |
| Kling 3.0 Turbo | 5 s, 720p, no audio switch | $0.419 | from docs | 7.5 | $0.528 | API | 21% |
| Kling 2.6 ? | 5 s, sound off (API 1080p; MCP resolution not stated) | $0.333 | from docs | 5 | $0.352 | API | 5% |
| Kling O3 first/last frame | 5 s, std (720p), sound off | $0.342 | from docs | 5 | $0.352 | API | 3% |
| Kling O3 image reference | 5 s, std (720p), sound off | $0.342 | from docs | 5 | $0.352 | API | 3% |
| Grok Video 1.5 | 5 s, 480p, no audio switch | $0.400 | tested (estimate endpoint) | 12.5 | $0.880 | API | 55% |
| MiniMax H3 | 5 s, 2K, no audio switch | $0.650 | tested (estimate endpoint) | 10 | $0.704 | API | 8% |
| MAGI-2 | 5 s, 1080p, audio off (API: contact sales) | $0.400 | from docs | 12.5 | $0.880 | API | 55% |
| Cinema Studio 4.0 | 5 s, 480p, audio off (API price is an estimate, billed by tokens) | $1.028 | from docs | 15 | $1.056 | API | 3% |
| Hailuo 2.3 ? | **6 s** (shortest on both), 768p, variant `minimax-2.3` | $0.280 | tested (estimate endpoint) | 6 | $0.422 | API | 34% |
| Kling 3.0 Motion Control | **4 s** source clip, std (720p) | $0.368 | from docs | 8 | $0.563 | API | 35% |
| Kling O3 video edit ? | **4 s** source clip, std (720p) | $0.378 | from docs | 6 | $0.422 | API | 10% |
| Genjutsu motion transfer | **4 s** source clip, 480p | $0.616 | from docs | 8 | $0.563 | MCP | 9% |
| Genjutsu object swap | **4 s** source clip, 480p | $0.616 | from docs | 10 | $0.704 | API | 12% |
| Genjutsu Light motion transfer ? | **4 s** source clip, 480p | $0.296 | from docs | 4 | $0.281 | MCP | 5% |
| Genjutsu Light object swap ? | **4 s** source clip, 720p (lowest on both) | $0.588 | from docs | 10 | $0.704 | API | 16% |

API paths and MCP names for each row are in [model-matching.md](model-matching.md).

## Extra checks at other settings

| Model | Settings | API USD | API label | MCP credits | MCP in USD | Cheaper | Cheaper by |
|---|---|---|---|---|---|---|---|
| Seedance 2.5 | 5 s, 720p, audio off | $1.323 | from docs | 35 | $2.463 | API | 46% |
| Kling 4.5 Preview | 5 s, 1080p | $0.985 | from docs | 12.5 | $0.880 | MCP | 11% |
| Kling 3.0 | 5 s, pro (1080p), sound off | $0.481 | from docs | 8.75 | $0.616 | API | 22% |
| Kling 3.0 | 5 s, 4k, sound off | $1.575 | from docs | 30 | $2.111 | API | 25% |
| Happy Horse 1.0 ? | 5 s, 1080p | $1.400 | tested (estimate endpoint) | 22.5 | $1.583 | API | 12% |
| Happy Horse 1.1 ? | 5 s, 1080p | $0.900 | tested (estimate endpoint) | 22.5 | $1.583 | API | 43% |
| MiniMax H3 Highspeed against H3 Max ? | 5 s, 480p (probably different models) | $0.200 | tested (estimate endpoint) | 7.5 | $0.528 | API | 62% |

The winner can change with resolution, so check the exact settings you plan to use.

## What one credit really costs

$0.0704 is already the rate with all 270 credits used, so the two figures you asked for are the same number. It is the lowest the Starter plan gives.

| Credits used in the month | USD per credit | A 5-credit video costs | Label |
|---|---|---|---|
| 270 (all of them) | $0.0704 | $0.35 | calculated |
| 135 (half) | $0.1407 | $0.70 | calculated |
| 50 | $0.3800 | $1.90 | calculated |
| 2 (what we have used so far) | $9.5000 | $47.50 | calculated |

## Cautions

- **The $19 Starter price is yours, not checked.** The MCP plan tool does not show the Starter price, and it lists the other plans in euros. The 270-credit grant is tested (`transactions`).
- **MCP prices may be temporary.** The MCP reports a `generation_price_discount` from 14 to 21 Dec 2026 without saying which models it covers. Re-quote after 21 Dec before publishing.
- **Seedance 2.0 `std` needs a Plus plan** according to `models_explore`, so a Starter account cannot use that row. The `fast` mode works on Starter and costs 5 credits ($0.352) for 5 s at 480p, but the API has no `fast` path.
- **Larger plans cost less per credit.** The MCP shows Plus at €25 for 1,000 credits a month and Ultra at €45 for 3,000, both billed annually (from MCP tool). At about €0.025 (Plus) or €0.015 (Ultra) per credit, with all credits used, the MCP would be cheaper for most of these models. For example, Happy Wan would cost about €0.13 on Plus against $0.25 on the API.
- **The Motion Control, Video Edit and Genjutsu rows** assume exactly 4 s of source. The API rounds some source clips up to a whole second. The Genjutsu quotes had a clip but no reference image.
- **Higgsfield API credits are not MCP credits.** The estimate endpoint returned 11.2 credits for $0.70 (tested), which is $0.0625 each on the API.
