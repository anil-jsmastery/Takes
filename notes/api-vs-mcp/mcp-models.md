# Higgsfield MCP video models

Source: [higgsfield-mcp-models.md](../higgsfield-mcp-models.md), read from the MCP on 15 Dec 2026 (`models_explore` and `estimate_video_cost`). Nothing was generated.

**71 video models**, plus `auto`, an alias that runs `seedance_2_5`.

- All credit numbers are "from MCP tool". Only the 2-credit price of `seedance_2_0_mini` is also "tested": we were charged exactly that.
- Each cost is for one video at the shortest duration and lowest resolution, with audio off where there is a switch.
- `*` means quoted without the source clip the model needs, so it is a rough figure.
- "not found" means the cost tool could not quote it without media we did not upload, or does not support it.
- Four Genjutsu rows are new quotes made for this report.
- The MCP reports a `generation_price_discount` from 14 to 21 Dec 2026. It does not say which models it covers, so these prices may rise after 21 Dec.

| MCP name | Model | Kind | Credits | Settings quoted |
|---|---|---|---|---|
| `grok_video_v15_lite` | Grok Imagine Video 1.5 Lite (xAI) | text-to-video, image-to-video | 1 | 1 s, 480p |
| `grok_video` | Grok Video (xAI) | text-to-video, image-to-video | 1.5 | 1 s (no resolution option) |
| `wan3_0` | Wan 3.0 (Wan) | text-to-video, image-to-video (first and last frame) | 1.5 | 2 s, 480p, audio off |
| `happy_wan` | Happy Wan (Falcon) | text-to-video, image-to-video (first and last frame), edit/extend | 2 | 2 s, 480p, audio off |
| `seedance_2_0_mini` | Seedance 2.0 Mini (Bytedance) | text-to-video, image-to-video (first and last frame) | 2 | 4 s, 480p, audio off |
| `gemini_omni_flash_1_2` | Gemini Omni Flash 1.2 (Google) | text-to-video, image-to-video (first and last frame), edit/extend | 2.25 | 3 s, 360p |
| `wan3_0_prime` | Wan 3.0 Prime (Wan) | text-to-video, image-to-video (first and last frame) | 2.5 | 2 s, 480p, audio off |
| `cinematic_studio_video_v2` | Cinema Studio Video (Higgsfield) | text-to-video, image-to-video (first and last frame) | 3 | 3 s, std mode, sound off |
| `gemini_omni_flash_1_1` | Gemini Omni Flash 1.1 (Google) | text-to-video, image-to-video (first and last frame), edit/extend | 3 | 3 s, 360p |
| `happy_wan_prime` | Happy Wan Prime (Falcon) | text-to-video, image-to-video (first and last frame), edit/extend | 3 | 2 s, 480p, audio off |
| `kling_4_5_preview` | Kling 4.5 Preview (Kling) | text-to-video, image-to-video (first and last frame) | 3 | 3 s, 480p draft |
| `kling_o3_flf` | Kling 3.0 Omni (Frames) (Kling) | text-to-video, image-to-video (first and last frame) | 3 | 3 s, std mode, sound off |
| `kling_o3_image_reference` | Kling 3.0 Omni (Kling) | text-to-video, reference-to-video | 3 | 3 s, std mode, sound off |
| `minimax_hailuo` | Minimax Hailuo (Hailuo) | text-to-video, image-to-video (first and last frame) | 3 | 6 s, 512, variant `minimax` or `minimax-fast` |
| `wan2_7` | Wan 2.7 (Wan) | text-to-video, image-to-video (first and last frame) | 3 | 2 s, 720p |
| `kling3_0` | Kling v3.0 (Kling) | text-to-video, image-to-video (first and last frame) | 4.5 | 3 s, std mode, sound off |
| `kling3_0_turbo` | Kling 3.0 Turbo (Kling) | text-to-video, image-to-video | 4.5 | 3 s, 720p |
| `kling_4_0_flash` | Kling 4.0 Flash (Kling) | text-to-video, image-to-video, edit/extend | 4.5 | 3 s, 720p |
| `cinematic_studio_video` | Cinema Studio Video (Higgsfield) | text-to-video, image-to-video (first and last frame) | 5 | 5 s, sound off (no resolution option) |
| `grok_video_v15` | Grok Video 1.5 (xAI) | text-to-video, image-to-video | 5 | 2 s, 480p |
| `kling2_6` | Kling 2.6 Video (Kling) | text-to-video, image-to-video | 5 | 5 s, sound off (no resolution option) |
| `veo3_1_lite` | Google Veo 3.1 Lite (Google) | text-to-video, image-to-video (first and last frame) | 6 | 4 s, audio off (no resolution option) |
| `happy_horse_video` | Happy Horse Video (Happy Horse) | text-to-video, image-to-video | 7.5 | 3 s, 720p |
| `kling4_0` | Kling 4.0 (Kling) | text-to-video, image-to-video (first and last frame), edit/extend | 7.5 | 3 s, 720p |
| `minimax_h3_max` | MiniMax H3 Max (MiniMax) | text-to-video, image-to-video (first and last frame) | 7.5 | 5 s, 480p |
| `wan2_6` | Wan 2.6 Video (Wan) | text-to-video, reference-to-video | 7.5 | 5 s, 720p |
| `minimax_h3` | MiniMax H3 (MiniMax) | text-to-video, image-to-video (first and last frame) | 8 | 4 s, 2K (only option) |
| `seedance_2_5_flash` | Seedance 2.5 Flash (Bytedance) | text-to-video, image-to-video (first and last frame), edit/extend | 8 | 4 s, 480p, audio off |
| `magi_2` | MAGI-2 (Sand AI) | text-to-video, image-to-video (first and last frame) | 10 | 4 s, 1080p (only option), audio off |
| `cinematic_studio_video_4_0` | Cinema Studio 4.0 (Higgsfield) | text-to-video, image-to-video (first and last frame), edit/extend | 12 | 4 s, 480p, audio off |
| `seedance_2_0` | Seedance 2.0 (Bytedance) | text-to-video, image-to-video (first and last frame) | 12 | 4 s, 480p, audio off |
| `seedance_2_5` | Seedance 2.5 (Bytedance) | text-to-video, image-to-video (first and last frame), edit/extend | 12 | 4 s, 480p draft, audio off |
| `cinematic_studio_3_0` | Cinema Studio Video 3.0 (Higgsfield) | text-to-video, image-to-video (first and last frame) | 14 | 4 s, 480p, audio off |
| `cinematic_studio_video_3_5` | Cinematic Studio Video 3.5 | text-to-video, image-to-video (first and last frame) | 14 | 4 s, 480p, audio off |
| `veo3_1` | Google Veo 3.1 (Google) | text-to-video, image-to-video | 16 | 4 s, basic quality, `veo-3-1-fast` |
| `flux_3_video` | FLUX 3 Video (Black Forest Labs) | text-to-video, image-to-video (first and last frame) | 30 | 5 s, 720p, audio off |
| `higgsfield_preset` | Higgsfield preset (legacy) | image-to-video | not found | needs a preset ID; presets cannot be quoted |
| `hf_mult_motion_control` | Genjutsu (Higgsfield) | motion transfer / replace / lip-sync | 8 | 4 s, 480p, quoted with our own finished 4 s clip and no image |
| `hf_mult_motion_control_flash` | Genjutsu Lite (Higgsfield) | motion transfer / replace / lip-sync | 4 | 4 s, 480p, quoted the same way |
| `kling3_0_motion_control` | Kling 3.0 Motion Control | motion transfer / replace / lip-sync | 7* | 3 s, std mode |
| `hf_mult_replace_object` | Genjutsu (Higgsfield) | motion transfer / replace / lip-sync | 10 | 4 s, 480p, quoted the same way |
| `hf_mult_replace_object_flash` | Genjutsu Lite (Higgsfield) | motion transfer / replace / lip-sync | 10 | 4 s, 720p (480p refused), quoted the same way |
| `cameo` | Higgsfield Isekai (Higgsfield) | motion transfer / replace / lip-sync | 10* | 4 s |
| `draw_to_video` | Draw To Video | motion transfer / replace / lip-sync | 15.5* | 4 s, 480p, audio off |
| `intone` | Higgsfield Intone (Higgsfield) | motion transfer / replace / lip-sync | not found | needs the source media to quote |
| `sync_so` | Sync Lipsync 3 | motion transfer / replace / lip-sync | 14.4* | 4 s |
| `kling_video_edit` | Kling 3.0 Omni Edit (Kling) | video edit / reframe | 4.5* | 3 s, std mode |
| `flux_3_video_edit` | FLUX 3 Video Edit (Black Forest Labs) | video edit / reframe | 1 per second | from its description; 15 quoted with no clip (15 s maximum) |
| `reframe` | Reframe | video edit / reframe | 15.75* | 4 s, 480p |
| `videoshop_edit` | Editing Room Edit (Higgsfield) | video edit / reframe | not found | needs the source media to quote |
| `videoshop_relight` | Editing Room Relight (Higgsfield) | video edit / reframe | not found | needs the source media to quote |
| `videoshop_camera_move` | Editing Room Camera Move (Higgsfield) | video edit / reframe | not found | needs the source media to quote |
| `videoshop_genjutsu` | Editing Room Genjutsu (Higgsfield) | video edit / reframe | not found | needs the source media to quote |
| `video_background_remover` | Video Background Remover | upscale / cleanup / utility | 1* | no clip length given |
| `sam_3_video` | Remove Background | upscale / cleanup / utility | not found | quote tool returned a 500 error |
| `bytedance_video_upscale` | Bytedance Video Upscale | upscale / cleanup / utility | 1* | 1080p, no clip length given |
| `video_upscale` | Video Upscale | upscale / cleanup / utility | 2* | no clip length given |
| `topaz_video` | Topaz | upscale / cleanup / utility | not found | quote tool does not support this model |
| `topaz_hyperion_2_5` | Topaz Hyperion 2.5 (topaz) | upscale / cleanup / utility | not found | needs the source media to quote |
| `video_deflicker` | Video Deflicker | upscale / cleanup / utility | 2* | no clip length given |
| `fps_boost` | FPS Boost | upscale / cleanup / utility | not found | needs the source media to quote |
| `depth_anything_video` | Depth Anything Video (Depth Anything) | upscale / cleanup / utility | not found | needs the source media to quote |
| `dubbing` | dubbing | dubbing / voice | 12* | 4 s, default engine |
| `voice_change` | voice_change | dubbing / voice | 1* | 4 s |
| `marketing_studio_video` | Marketing Studio (Higgsfield) | ads / marketing / property | 42 | 12 s (minimum), 480p, audio off |
| `marketing_studio_v2_video` | Marketing Studio Video (Higgsfield) | ads / marketing / property | 12 | `video_mode`, 4 s, 480p, audio off. Other types differ: `2d_motion` 5 s = 29.8, `ugc` 4 s = 31.98 |
| `marketing_studio_v2_reference2video` | Marketing Studio Reference Video (Higgsfield) | ads / marketing / property | 57.84* | 4 s (no resolution option) |
| `ad_multiplier` | Ad Multiplier (Higgsfield) | ads / marketing / property | 12 | 4 s, 480p, audio off |
| `ad_multiplier_v2` | Ad Multiplier Recreate (Higgsfield) | ads / marketing / property | not found | needs the source media to quote |
| `realtor_studio_video` | Property Studio video (Higgsfield) | ads / marketing / property | 12 | 4 s, 480p, audio off |
| `realtor_studio_video_lite` | Property Studio video (Higgsfield) | ads / marketing / property | 10 | 4 s, 1080p (only option), audio off |
