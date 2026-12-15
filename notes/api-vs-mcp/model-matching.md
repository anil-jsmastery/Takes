# Matching MCP names to API paths

Made 15 Dec 2026 from [api-models.md](api-models.md), [mcp-models.md](mcp-models.md) and `models_explore`.

- **On both:** 28 MCP models, covering 76 of the 100 API endpoints. 6 of these matches are uncertain ("?").
- **API only:** 24 endpoints.
- **MCP only:** 43 models.

Higgsfield publishes no mapping between the two, so every match is our own reading of names, versions, durations, resolutions and modes. The names never match exactly: the API uses a path per task, and the MCP uses one name with modes.

Your two examples: `happy_wan` matches `alibaba/happy-wan/...`. `seedance_2_0_mini`, the model we tested, has **no API match**: there is no "mini" path in the catalog or docs.

## On both

| MCP name | API path(s) | Sure? | Why |
|---|---|---|---|
| `happy_wan` | `alibaba/happy-wan/`: `image-to-video`, `reference-to-video`, `text-to-video`, `video-edit`, `video-extend` | yes | Same name, 2-45 s, same resolutions |
| `happy_wan_prime` | `alibaba/happy-wan-prime/`: `image-to-video`, `reference-to-video`, `text-to-video`, `video-edit`, `video-extend` | yes | Same name and modes |
| `wan3_0` | `alibaba/wan-3.0/`: `image-to-video`, `reference-to-video`, `text-to-video` | yes | Same name and resolutions |
| `wan3_0_prime` | `alibaba/wan-3.0-prime/`: `image-to-video`, `reference-to-video`, `text-to-video` | yes | Same name and resolutions |
| `wan2_7` | `wan/v2.7/`: `image-to-video`, `reference-to-video`, `text-to-video` | yes | Same name |
| `wan2_6` | `wan/v2.6/`: `text-to-video`, `reference-to-video` | yes | Same name. The MCP takes no first frame, so the API image-to-video path has no MCP equivalent |
| `happy_horse_video` | `alibaba/happy-horse/`: `image-to-video`, `reference-to-video`, `text-to-video`, `v1.1/image-to-video`, `v1.1/reference-to-video`, `v1.1/text-to-video` | ? | The API has versions 1.0 and 1.1. The MCP name and description give no version, and both fit its 3-15 s and 720p/1080p |
| `seedance_2_0` | `bytedance/seedance-2.0/`: `image-to-video`, `reference-to-video`, `text-to-video` | yes | Same name, 4-15 s, up to 4k. MCP `std` mode matches; the MCP `fast` mode has no API path |
| `seedance_2_5` | `bytedance/seedance-2.5/`: `finalize-draft`, `image-to-video`, `reference-to-video`, `text-to-video`, `video-edit`, `video-extend` | yes | Same name, 4-30 s, drafts, edit and extend. The MCP finalizes drafts with `draft_job_id` |
| `kling_4_5_preview` | `kling-video/v4.5-preview/`: `finalize-draft`, `image-to-video`, `text-to-video` | yes | Same name, 3-45 s, 480p draft and 1080p |
| `kling4_0` | `kling-video/v4.0/`: `image-to-video`, `reference-to-video`, `text-to-video`, `video-edit` | yes | Same name |
| `kling_4_0_flash` | `kling-video/v4.0-flash/`: `image-to-video`, `reference-to-video`, `text-to-video`, `video-edit` | yes | Same name, 720p only |
| `kling3_0` | `kling-video/v3.0/`: `4k/image-to-video`, `4k/text-to-video`, `pro/image-to-video`, `pro/text-to-video`, `std/image-to-video`, `std/text-to-video` | yes | Same name. MCP modes `std`, `pro`, `4k` are separate API paths |
| `kling3_0_turbo` | `kling-video/v3.0-turbo/`: `image-to-video`, `text-to-video` | yes | Same name |
| `kling2_6` | `kling-video/v2.6/pro/`: `image-to-video`, `text-to-video` | ? | Same version and 5/10 s choices, but the API is the Pro tier and the MCP does not state a tier or resolution |
| `kling_o3_flf` | `kling-video/o3/first-last-frame` | yes | Same modes and 3-15 s. The MCP calls it "Kling 3.0 Omni (Frames)" |
| `kling_o3_image_reference` | `kling-video/o3/image-reference` | yes | Same modes and 3-15 s. The MCP calls it "Kling 3.0 Omni" |
| `kling_video_edit` | `kling-video/o3/video-edit` | ? | The MCP title is "Kling 3.0 Omni Edit". We chose `o3` over `omni` because only `o3` has the `4k` mode |
| `kling3_0_motion_control` | `kling-video/v3/motion-control/`: `pro`, `std` | yes | Same name, `std` and `pro` |
| `grok_video_v15` | `xai/grok-imagine-video/v1.5/reference-to-video` | yes | Same version, inputs and resolutions. Minimum length differs: 2 s on the MCP, 1 s on the API |
| `minimax_h3` | `minimax/h3/`: `text-to-video`, `image-to-video`, `reference-to-video` | yes | Same name, 2K only. Minimum length differs: 4 s on the MCP, 5 s on the API |
| `minimax_hailuo` | `minimax/hailuo-2.3/standard/`: `image-to-video`, `text-to-video` | ? | Only for the MCP variant `minimax-2.3`. The other three variants have no API path, and the MCP does not say "Standard" |
| `magi_2` | `sand/magi-2/`: `image-to-video`, `reference-to-video`, `text-to-video` | yes | Same name, 1080p. On the API it is "contact sales" |
| `cinematic_studio_video_4_0` | `higgsfield/cinema-studio/4.0` | yes | Same name and controls. The MCP also offers 1080p |
| `hf_mult_motion_control` | `higgsfield/genjutsu/motion-transfer/v1.0` | yes | Same product name and function |
| `hf_mult_replace_object` | `higgsfield/genjutsu/object-swap/v1.0` | yes | Same product name and function |
| `hf_mult_motion_control_flash` | `higgsfield/genjutsu-light/motion-transfer/v1.0` | ? | The API says "Light", the MCP says "Lite". Same function and 15 s limit |
| `hf_mult_replace_object_flash` | `higgsfield/genjutsu-light/object-swap/v1.0` | ? | "Light" against "Lite", and the MCP has no 480p here but does list 4k |

## API only

| API path(s) | Note |
|---|---|
| `minimax/h3-lite/`: `image-to-video`, `reference-to-video`, `text-to-video` | The model our app uses. The MCP answered "unknown model" twice (tested) |
| `minimax/h3-highspeed/`: `image-to-video`, `reference-to-video`, `text-to-video` | ? Could be the MCP's `minimax_h3_max`: both offer 480p/768p and are called fast. But the MCP needs 5 s or more and takes 12 reference images; the API starts at 4 s and takes 9. Not counted as a match |
| `lightricks/ltx-2.5/`: `image-to-video/fast`, `image-to-video/pro`, `text-to-video/fast`, `text-to-video/pro` | LTX is not on the MCP |
| `pixverse/v6/`: `image-to-video`, `text-to-video` | PixVerse is not on the MCP |
| `kling-video/v2.5-turbo/`: `pro/image-to-video`, `pro/text-to-video`, `standard/image-to-video` |  |
| `kling-video/omni/`: `first-last-frame`, `image-reference`, `video-edit`, `video-reference` | The older Kling Omni family |
| `kling-video/motion-control/`: `pro`, `std` | Kling 2.6 Motion Control. The MCP has only the 3.0 version |
| `kling-video/o3/video-reference` | The MCP has O3 edit, frames and image reference, but no video reference |
| `higgsfield/genjutsu/restyle/v1.0` | ? Not a model on the MCP, but its Genjutsu presets (`execute_preset`) may do the same |
| `wan/v2.6/image-to-video` | The MCP's `wan2_6` takes no first frame |

## MCP only

| MCP name | Kind | Note |
|---|---|---|
| `grok_video_v15_lite` | text-to-video, image-to-video | Only full Grok Video 1.5 is on the API |
| `grok_video` | text-to-video, image-to-video | Only version 1.5 is on the API |
| `seedance_2_0_mini` | text-to-video, image-to-video (first and last frame) | The model we tested |
| `gemini_omni_flash_1_2` | text-to-video, image-to-video (first and last frame), edit/extend |  |
| `cinematic_studio_video_v2` | text-to-video, image-to-video (first and last frame) |  |
| `gemini_omni_flash_1_1` | text-to-video, image-to-video (first and last frame), edit/extend |  |
| `cinematic_studio_video` | text-to-video, image-to-video (first and last frame) |  |
| `veo3_1_lite` | text-to-video, image-to-video (first and last frame) |  |
| `minimax_h3_max` | text-to-video, image-to-video (first and last frame) | ? See `minimax/h3-highspeed` above |
| `seedance_2_5_flash` | text-to-video, image-to-video (first and last frame), edit/extend | Only full Seedance 2.5 is on the API |
| `cinematic_studio_3_0` | text-to-video, image-to-video (first and last frame) |  |
| `cinematic_studio_video_3_5` | text-to-video, image-to-video (first and last frame) |  |
| `veo3_1` | text-to-video, image-to-video |  |
| `flux_3_video` | text-to-video, image-to-video (first and last frame) |  |
| `higgsfield_preset` | image-to-video |  |
| `cameo` | motion transfer / replace / lip-sync |  |
| `draw_to_video` | motion transfer / replace / lip-sync |  |
| `intone` | motion transfer / replace / lip-sync |  |
| `sync_so` | motion transfer / replace / lip-sync | Lip-sync |
| `flux_3_video_edit` | video edit / reframe |  |
| `reframe` | video edit / reframe |  |
| `videoshop_edit` | video edit / reframe |  |
| `videoshop_relight` | video edit / reframe |  |
| `videoshop_camera_move` | video edit / reframe |  |
| `videoshop_genjutsu` | video edit / reframe |  |
| `video_background_remover` | upscale / cleanup / utility |  |
| `sam_3_video` | upscale / cleanup / utility |  |
| `bytedance_video_upscale` | upscale / cleanup / utility |  |
| `video_upscale` | upscale / cleanup / utility |  |
| `topaz_video` | upscale / cleanup / utility |  |
| `topaz_hyperion_2_5` | upscale / cleanup / utility |  |
| `video_deflicker` | upscale / cleanup / utility |  |
| `fps_boost` | upscale / cleanup / utility |  |
| `depth_anything_video` | upscale / cleanup / utility |  |
| `dubbing` | dubbing / voice |  |
| `voice_change` | dubbing / voice |  |
| `marketing_studio_video` | ads / marketing / property |  |
| `marketing_studio_v2_video` | ads / marketing / property |  |
| `marketing_studio_v2_reference2video` | ads / marketing / property |  |
| `ad_multiplier` | ads / marketing / property |  |
| `ad_multiplier_v2` | ads / marketing / property |  |
| `realtor_studio_video` | ads / marketing / property |  |
| `realtor_studio_video_lite` | ads / marketing / property |  |
