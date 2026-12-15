# Higgsfield API video models

Collected 15 Dec 2026. Nothing was generated.

**100 endpoints in 31 model families.** 97 are in the public console catalog. Three more (MiniMax H3) are only in the docs.

Sources, all "from docs" unless a row says otherwise:

- Model pages on the public console site, `https://open.higgsfield.ai/models/<path>/playground` (`console.higgsfield.ai` redirects there): price, status and family lists. We started from the site map and followed every "More models by" table until no new path appeared.
- `https://dash.higgsfield.ai/models/<path>/llms.txt`: max duration and resolutions, from the input schema.
- `https://docs.higgsfield.ai/docs/models/video-generation.md`: cross-check. It lists 67 video entries, and every one is in this table.
- "tested" means our own call to the free estimate endpoint returned a matching dollar amount.

Prices are USD per output second with audio off where there is a choice, unless the row says otherwise. They are standard self-serve rates before any account discount.

| Model path | Kind | Max duration | Resolutions | USD per second | Price label |
|---|---|---|---|---|---|
| `alibaba/happy-horse/image-to-video` | image-to-video | 15 s (min 2) | 720p, 1080p | 720p $0.14; 1080p $0.28 | from docs |
| `alibaba/happy-horse/reference-to-video` | reference-to-video | 15 s (min 2) | 720p, 1080p | 720p $0.14; 1080p $0.28 | from docs |
| `alibaba/happy-horse/text-to-video` | text-to-video | 15 s (min 3) | 720p, 1080p | 720p $0.14; 1080p $0.28 | from docs, tested (both resolutions) |
| `alibaba/happy-horse/v1.1/image-to-video` | image-to-video | 15 s (min 2) | 720p, 1080p | 720p $0.14; 1080p $0.18 | from docs |
| `alibaba/happy-horse/v1.1/reference-to-video` | reference-to-video | 15 s (min 2) | 720p, 1080p | 720p $0.14; 1080p $0.18 | from docs |
| `alibaba/happy-horse/v1.1/text-to-video` | text-to-video | 15 s (min 3) | 720p, 1080p | 720p $0.14; 1080p $0.18 | from docs, tested (both resolutions) |
| `alibaba/happy-wan-prime/image-to-video` | image-to-video | 45 s (min 2) | 480p, 720p, 1080p | 480p $0.068; 720p $0.14; 1080p $0.28 (input video seconds also billed: $0.0408 / $0.084 / $0.168) | from docs |
| `alibaba/happy-wan-prime/reference-to-video` | reference-to-video | 45 s (min 2) | 480p, 720p, 1080p | 480p $0.068; 720p $0.14; 1080p $0.28 (input video seconds also billed: $0.0408 / $0.084 / $0.168) | from docs |
| `alibaba/happy-wan-prime/text-to-video` | text-to-video | 45 s (min 2) | 480p, 720p, 1080p | 480p $0.068; 720p $0.14; 1080p $0.28 (input video seconds also billed: $0.0408 / $0.084 / $0.168) | from docs |
| `alibaba/happy-wan-prime/video-edit` | video edit | follows the input video | 480p, 720p, 1080p | 480p $0.068; 720p $0.14; 1080p $0.28 (input video seconds also billed: $0.0408 / $0.084 / $0.168) | from docs |
| `alibaba/happy-wan-prime/video-extend` | video extend | 45 s (min 2) | 480p, 720p, 1080p | 480p $0.068; 720p $0.14; 1080p $0.28 (input video seconds also billed: $0.0408 / $0.084 / $0.168) | from docs |
| `alibaba/happy-wan/image-to-video` | image-to-video | 45 s (min 2) | 480p, 720p, 1080p | 480p $0.05; 720p $0.10; 1080p $0.20 (input video seconds also billed at the same rate) | from docs |
| `alibaba/happy-wan/reference-to-video` | reference-to-video | 45 s (min 2) | 480p, 720p, 1080p | 480p $0.05; 720p $0.10; 1080p $0.20 (input video seconds also billed at the same rate) | from docs |
| `alibaba/happy-wan/text-to-video` | text-to-video | 45 s (min 2) | 480p, 720p, 1080p | 480p $0.05; 720p $0.10; 1080p $0.20 (input video seconds also billed at the same rate) | from docs |
| `alibaba/happy-wan/video-edit` | video edit | follows the input video | 480p, 720p, 1080p | 480p $0.05; 720p $0.10; 1080p $0.20 (input video seconds also billed at the same rate) | from docs |
| `alibaba/happy-wan/video-extend` | video extend | 45 s (min 2) | 480p, 720p, 1080p | 480p $0.05; 720p $0.10; 1080p $0.20 (input video seconds also billed at the same rate) | from docs |
| `alibaba/wan-3.0-prime/image-to-video` | image-to-video | 30 s (min 2) | 480p, 720p, 1080p | 480p $0.051; 720p $0.105; 1080p $0.21 | from docs |
| `alibaba/wan-3.0-prime/reference-to-video` | reference-to-video | 30 s (min 2) | 480p, 720p, 1080p | 480p $0.051; 720p $0.105; 1080p $0.21; with a video input: $0.1013 / $0.2084 / $0.4341 | from docs |
| `alibaba/wan-3.0-prime/text-to-video` | text-to-video | 30 s (min 2) | 480p, 720p, 1080p | 480p $0.051; 720p $0.105; 1080p $0.21 | from docs |
| `alibaba/wan-3.0/image-to-video` | image-to-video | 30 s (min 2) | 480p, 720p, 1080p | 480p $0.0375; 720p $0.075; 1080p $0.15 | from docs |
| `alibaba/wan-3.0/reference-to-video` | reference-to-video | 30 s (min 2) | 480p, 720p, 1080p | 480p $0.0375; 720p $0.075; 1080p $0.15; with a video input: $0.0747 / $0.1493 / $0.3011 | from docs |
| `alibaba/wan-3.0/text-to-video` | text-to-video | 30 s (min 2) | 480p, 720p, 1080p | 480p $0.0375; 720p $0.075; 1080p $0.15 | from docs |
| `bytedance/seedance-2.0/image-to-video` | image-to-video | 15 s (min 4) | 480p, 720p, 1080p, 4k | 480p $0.0804; 720p $0.1735; 1080p $0.4293; 4k $0.8907 | from docs |
| `bytedance/seedance-2.0/reference-to-video` | reference-to-video | 15 s (min 4) | 480p, 720p, 1080p, 4k | 480p $0.0804; 720p $0.1735; 1080p $0.4293; 4k $0.8907; with a video input: $0.0991 / $0.2128 / $0.5183 / $1.0669 | from docs |
| `bytedance/seedance-2.0/text-to-video` | text-to-video | 15 s (min 4) | 480p, 720p, 1080p, 4k | 480p $0.0804; 720p $0.1735; 1080p $0.4293; 4k $0.8907 | from docs |
| `bytedance/seedance-2.5/finalize-draft` | finalize draft | follows the draft | 1080p, 4k | 1080p $0.6518 or $0.7858; 4k $1.1052 or $1.2309 (the page lists two rates each without saying why) | from docs |
| `bytedance/seedance-2.5/image-to-video` | image-to-video | 30 s (min 4) | 480p, 720p, 1080p, 4k | 480p $0.1177; 720p $0.2647; 1080p $0.6518; 4k $1.1052 | from docs |
| `bytedance/seedance-2.5/reference-to-video` | reference-to-video | 30 s (min 4) | 480p, 720p, 1080p, 4k | 480p $0.1177; 720p $0.2647; 1080p $0.6518; 4k $1.1052; with a video input: $0.1387 / $0.3264 / $0.7858 / $1.2309 | from docs |
| `bytedance/seedance-2.5/text-to-video` | text-to-video | 30 s (min 4) | 480p, 720p, 1080p, 4k | 480p $0.1177; 720p $0.2647; 1080p $0.6518; 4k $1.1052 | from docs |
| `bytedance/seedance-2.5/video-edit` | video edit | follows the input video | 480p, 720p, 1080p, 4k | 480p $0.1387; 720p $0.3264; 1080p $0.7858; 4k $1.2309 | from docs |
| `bytedance/seedance-2.5/video-extend` | video extend | 30 s (min 4) | 480p, 720p, 1080p, 4k | 480p $0.1387; 720p $0.3264; 1080p $0.7858; 4k $1.2309 | from docs |
| `higgsfield/cinema-studio/4.0` | text or reference-to-video | 30 s (min 4) | 480p, 720p | 480p about $0.2057; 720p about $0.4623 (billed by video tokens, so varies with aspect ratio and input video) | from docs |
| `higgsfield/genjutsu-light/motion-transfer/v1.0` | motion transfer | 15 s (first 15 s of the source) | 480p, 720p, 1080p | 480p $0.0739; 720p $0.1471; 1080p $0.2936 | from docs |
| `higgsfield/genjutsu-light/object-swap/v1.0` | object swap | 15 s (first 15 s of the source) | 480p, 720p, 1080p | 480p $0.0739; 720p $0.1471; 1080p $0.2936 | from docs |
| `higgsfield/genjutsu/motion-transfer/v1.0` | motion transfer | 30 s (source clip) | 480p, 720p, 1080p | 480p $0.154; 720p $0.3446; 1080p $0.8346 (per source second, rounded up) | from docs |
| `higgsfield/genjutsu/object-swap/v1.0` | object swap | 30 s (source clip) | 480p, 720p, 1080p | 480p $0.154; 720p $0.3446; 1080p $0.8346 (per source second, rounded up) | from docs |
| `higgsfield/genjutsu/restyle/v1.0` | restyle | 30 s (source clip) | 480p, 720p, 1080p | roughly 480p $0.318; 720p $0.681; 1080p $1.632 | from docs |
| `kling-video/motion-control/pro` | motion control | follows the input video | 1080p (fixed) | 1080p $0.0779 (per reference-video second) | from docs |
| `kling-video/motion-control/std` | motion control | follows the input video | 720p (fixed) | 720p $0.0523 (per reference-video second) | from docs |
| `kling-video/o3/first-last-frame` | first/last-frame-to-video | 15 s (min 3) | 720p (std), 1080p (pro), 4k | 720p $0.0683 (audio $0.0911); 1080p $0.086 (audio $0.1075); 4k not found | from docs |
| `kling-video/o3/image-reference` | image-reference-to-video | 15 s (min 3) | 720p (std), 1080p (pro), 4k | 720p $0.0683 (audio $0.0911); 1080p $0.086 (audio $0.1075); 4k not found | from docs |
| `kling-video/o3/video-edit` | video edit | follows the input video | 720p (std), 1080p (pro), 4k | 720p $0.0945; 1080p $0.1263; 4k not found | from docs |
| `kling-video/o3/video-reference` | video-reference-to-video | 10 s (min 3) | 720p (std), 1080p (pro) | 720p $0.0945; 1080p $0.1263 | from docs |
| `kling-video/omni/first-last-frame` | first/last-frame-to-video | 10 s (choices: 5, 10) | 720p (std), 1080p (pro) | 720p $0.0632; 1080p $0.0837 | from docs |
| `kling-video/omni/image-reference` | image-reference-to-video | 10 s (min 3) | 720p (std), 1080p (pro) | 720p $0.0632; 1080p $0.0837 | from docs |
| `kling-video/omni/video-edit` | video edit | follows the input video | 720p (std), 1080p (pro) | 720p $0.0945; 1080p $0.1252 | from docs |
| `kling-video/omni/video-reference` | video-reference-to-video | 10 s (min 3) | 720p (std), 1080p (pro) | 720p $0.0945; 1080p $0.1252 | from docs |
| `kling-video/v2.5-turbo/pro/image-to-video` | image-to-video | 10 s (choices: 5, 10) | 1080p (fixed) | 1080p $0.0525 | from docs |
| `kling-video/v2.5-turbo/pro/text-to-video` | text-to-video | 10 s (choices: 5, 10) | 1080p (fixed) | 1080p $0.0525 | from docs |
| `kling-video/v2.5-turbo/standard/image-to-video` | image-to-video | 10 s (choices: 5, 10) | 720p (fixed) | 720p $0.0315 | from docs |
| `kling-video/v2.6/pro/image-to-video` | image-to-video | 10 s (choices: 5, 10) | 1080p (fixed) | 1080p $0.0666 (audio $0.1332) | from docs |
| `kling-video/v2.6/pro/text-to-video` | text-to-video | 10 s (choices: 5, 10) | 1080p (fixed) | 1080p $0.0666 (audio $0.1332) | from docs |
| `kling-video/v3.0-turbo/image-to-video` | image-to-video | 15 s (min 3) | 720p, 1080p | 720p $0.0839; 1080p $0.1049 | from docs |
| `kling-video/v3.0-turbo/text-to-video` | text-to-video | 15 s (min 3) | 720p, 1080p | 720p $0.0839; 1080p $0.1049 | from docs |
| `kling-video/v3.0/4k/image-to-video` | image-to-video | 15 s (min 3) | 4k (fixed) | 4k $0.3151 | from docs |
| `kling-video/v3.0/4k/text-to-video` | text-to-video | 15 s (min 3) | 4k (fixed) | 4k $0.3151 | from docs |
| `kling-video/v3.0/pro/image-to-video` | image-to-video | 15 s (min 3) | 1080p (fixed) | 1080p $0.0962 (audio $0.1443) | from docs |
| `kling-video/v3.0/pro/text-to-video` | text-to-video | 15 s (min 3) | 1080p (fixed) | 1080p $0.0962 (audio $0.1443) | from docs |
| `kling-video/v3.0/std/image-to-video` | image-to-video | 15 s (min 3) | 720p (fixed) | 720p $0.0714 (audio $0.1071) | from docs |
| `kling-video/v3.0/std/text-to-video` | text-to-video | 15 s (min 3) | 720p (fixed) | 720p $0.0714 (audio $0.1071) | from docs |
| `kling-video/v3/motion-control/pro` | motion control | follows the input video | 1080p (fixed) | 1080p $0.1189 (per reference-video second) | from docs |
| `kling-video/v3/motion-control/std` | motion control | follows the input video | 720p (fixed) | 720p $0.092 (per reference-video second) | from docs |
| `kling-video/v4.0-flash/image-to-video` | image-to-video | 20 s (min 3) | 720p | 720p $0.094 | from docs |
| `kling-video/v4.0-flash/reference-to-video` | reference-to-video | 20 s (min 3) | 720p | 720p $0.094; with a video input: $0.063 per billed second (input and output both count) | from docs |
| `kling-video/v4.0-flash/text-to-video` | text-to-video | 20 s (min 3) | 720p | 720p $0.094 | from docs, tested |
| `kling-video/v4.0-flash/video-edit` | video edit | 20 s (min 3) | 720p | 720p $0.063 per billed second (input and output both count) | from docs |
| `kling-video/v4.0/image-to-video` | image-to-video | 30 s (min 3) | 720p, 1080p, 4k | 720p $0.1257; 1080p $0.1879; 4k $0.549; HDR adds $0.047 (1080p) or $0.078 (4k) | from docs |
| `kling-video/v4.0/reference-to-video` | reference-to-video | 30 s (min 3) | 720p, 1080p, 4k | 720p $0.1257; 1080p $0.1879; 4k $0.549; with a video input: $0.1544 / $0.2336 / 4k $0.329 per billed second; HDR extra | from docs |
| `kling-video/v4.0/text-to-video` | text-to-video | 30 s (min 3) | 720p, 1080p, 4k | 720p $0.1257; 1080p $0.1879; 4k $0.549; HDR adds $0.047 (1080p) or $0.078 (4k) | from docs |
| `kling-video/v4.0/video-edit` | video edit | 30 s (min 3) | 720p, 1080p, 4k | 720p $0.1544; 1080p $0.2336; 4k $0.329 per billed second (input and output both count) | from docs |
| `kling-video/v4.5-preview/finalize-draft` | finalize draft | follows the draft | 1080p (fixed) | 1080p $0.197 (per draft second) | from docs |
| `kling-video/v4.5-preview/image-to-video` | image-to-video | 45 s (min 3) | 480p, 1080p | 480p draft $0.049; 1080p $0.197 | from docs |
| `kling-video/v4.5-preview/text-to-video` | text-to-video | 45 s (min 3) | 480p, 1080p | 480p draft $0.049; 1080p $0.197 | from docs |
| `lightricks/ltx-2.5/image-to-video/fast` | image-to-video | 10 s (choices: 6, 8, 10) | 720p, 1080p, 2k, 4k | 720p $0.09; 1080p $0.13; 2k $0.19; 4k $0.30 (longer clips may differ) | from docs |
| `lightricks/ltx-2.5/image-to-video/pro` | image-to-video | 10 s (choices: 6, 8, 10) | 720p, 1080p | 720p $0.12; 1080p $0.17 | from docs |
| `lightricks/ltx-2.5/text-to-video/fast` | text-to-video | 10 s (choices: 6, 8, 10) | 720p, 1080p, 2k, 4k | 720p $0.09; 1080p $0.13; 2k $0.19; 4k $0.30 (longer clips may differ) | from docs, tested (720p) |
| `lightricks/ltx-2.5/text-to-video/pro` | text-to-video | 10 s (choices: 6, 8, 10) | 720p, 1080p | 720p $0.12; 1080p $0.17 | from docs |
| `minimax/h3-highspeed/image-to-video` | image-to-video | 15 s (min 4) | 480P, 768P | 480P $0.04; 768P $0.06 | from docs |
| `minimax/h3-highspeed/reference-to-video` | reference-to-video | 15 s (min 4) | 480P, 768P | 480P $0.04; 768P $0.06; input video seconds also billed; $0.03 per image after 5 | from docs |
| `minimax/h3-highspeed/text-to-video` | text-to-video | 15 s (min 4) | 480P, 768P | 480P $0.04; 768P $0.06 | from docs, tested (480P) |
| `minimax/h3-lite/image-to-video` | image-to-video | 15 s (min 4) | 480P, 768P | 480P $0.025; 768P $0.04 | from docs |
| `minimax/h3-lite/reference-to-video` | reference-to-video | 15 s (min 4) | 480P, 768P | 480P $0.025; 768P $0.04; input video seconds also billed; $0.02 per image after 5 | from docs |
| `minimax/h3-lite/text-to-video` | text-to-video | 15 s (min 4) | 480P, 768P | 480P $0.025; 768P $0.04 | from docs, tested (480P) |
| `minimax/hailuo-2.3/standard/image-to-video` | image-to-video | 10 s (choices: 6, 10) | not found | $0.0467 (6 s clip); $0.056 (10 s clip) | from docs |
| `minimax/hailuo-2.3/standard/text-to-video` | text-to-video | 10 s (choices: 6, 10) | 768p | $0.0467 (6 s clip); $0.056 (10 s clip) | from docs, tested (both lengths) |
| `pixverse/v6/image-to-video` | image-to-video | 15 s (min 1) | 360p, 540p, 720p, 1080p | 360p $0.025 (audio $0.035); 540p $0.035 ($0.045); 720p $0.045 ($0.06); 1080p $0.09 ($0.115) | from docs |
| `pixverse/v6/text-to-video` | text-to-video | 15 s (min 1) | 360p, 540p, 720p, 1080p | 360p $0.025 (audio $0.035); 540p $0.035 ($0.045); 720p $0.045 ($0.06); 1080p $0.09 ($0.115) | from docs |
| `sand/magi-2/image-to-video` | image-to-video | 30 s (min 4) | 1080p | 1080p $0.08 (contact sales to use it) | from docs |
| `sand/magi-2/reference-to-video` | reference-to-video | 30 s (min 4) | 1080p | 1080p $0.08 (contact sales to use it) | from docs |
| `sand/magi-2/text-to-video` | text-to-video | 30 s (min 4) | 1080p | 1080p $0.08 (contact sales to use it) | from docs |
| `wan/v2.6/image-to-video` | image-to-video | 15 s (choices: 5, 10, 15) | 480p, 720p, 1080p | 480p $0.0752; 720p $0.0752; 1080p $0.1129 | from docs |
| `wan/v2.6/reference-to-video` | reference-to-video | 10 s (choices: 5, 10) | 720p, 1080p | 720p $0.0752; 1080p $0.1129 | from docs |
| `wan/v2.6/text-to-video` | text-to-video | 15 s (choices: 5, 10, 15) | 720p, 1080p | 720p $0.0752; 1080p $0.1129 | from docs |
| `wan/v2.7/image-to-video` | image-to-video | 15 s (min 2) | 720p, 1080p | 720p $0.075; 1080p $0.1125 | from docs |
| `wan/v2.7/reference-to-video` | reference-to-video | 10 s (min 2) | 720p, 1080p | 720p $0.075; 1080p $0.1125 | from docs |
| `wan/v2.7/text-to-video` | text-to-video | 15 s (min 2) | 720p, 1080p | 720p $0.075; 1080p $0.1125 | from docs |
| `xai/grok-imagine-video/v1.5/reference-to-video` | text, image or reference-to-video | 15 s (min 1) | 480p, 720p, 1080p | 480p $0.08; 720p $0.14; 1080p $0.25 | from docs, tested (480p) |
| `minimax/h3/text-to-video` | text-to-video | 15 s (min 5) | 2K | 2K $0.13 | tested (estimate endpoint: $0.65 for 5 s) |
| `minimax/h3/image-to-video` | image-to-video | 15 s (min 5) | 2K | not found | not found |
| `minimax/h3/reference-to-video` | reference-to-video | 15 s (min 5) | 2K | not found | not found |

## Video workflows

The console also lists these as "workflows". They have no `llms.txt` page (404), so their inputs are not found.

| Path | What it does | USD per second | Label |
|---|---|---|---|
| `workflows/genjutsu` | motion transfer | per input second: 480p $0.318; 720p $0.681 | from docs |
| `workflows/genjutsu/object-swap` | object swap | per input second: 480p $0.318; 720p $0.681 | from docs |
| `workflows/cinema-studio-4-0` | same description and token prices as `higgsfield/cinema-studio/4.0` | same as that model | from docs |

## Limits of this list

- The prices come from public pages viewed signed out. Your account may have discounts or different access.
- 21 of the 97 `llms.txt` pages say "Public pricing information is not available", although the same model's console page shows a price. We used the console page.
- MAGI-2 is marked "contact sales". Our key got `403 model_unavailable` from the estimate endpoint (tested).
- If Higgsfield has a model that no public page links to, it would be missing here.
