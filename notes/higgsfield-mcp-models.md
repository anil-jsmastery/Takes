# Higgsfield MCP models

Read from the Higgsfield MCP (`models_explore`, action `list`) on 15 Dec 2026. Nothing was generated and no credits were spent.

| Type | Entries |
|---|---|
| Video | 72 (71 models plus the `auto` alias) |
| Image | 59 (58 models plus the `auto` alias) |
| Audio | 13 |
| 3D | 42 |

## How to read the costs

- Costs are **credits for one video**, from `estimate_video_cost`. The model list itself has no prices.
- Each quote uses the shortest duration and lowest resolution the model accepts, with audio off where there is a switch. The settings are shown beside each cost.
- Shortest durations differ (1 to 12 s), so compare the settings too, not only the credits.
- `*` means quoted without the source clip the model needs. Treat it as a rough figure.
- A quote does not prove the request would run. Quote again with the real inputs before generating.
- `auto` is an alias: it runs `seedance_2_5` for video and `gpt_image_2_6` for image.
- MiniMax H3 Lite, which the app uses through the API, is not in this list.

## Text-to-video

36 models, cheapest first. The quote tool priced each from a text prompt alone.

| MCP model name | Model | Credits | Settings quoted |
|---|---|---|---|
| `grok_video_v15_lite` | Grok Imagine Video 1.5 Lite (xAI) | 1 | 1 s, 480p |
| `grok_video` | Grok Video (xAI) | 1.5 | 1 s (no resolution option) |
| `wan3_0` | Wan 3.0 (Wan) | 1.5 | 2 s, 480p, audio off |
| `happy_wan` | Happy Wan (Falcon) | 2 | 2 s, 480p, audio off |
| `seedance_2_0_mini` | Seedance 2.0 Mini (Bytedance) | 2 | 4 s, 480p, audio off |
| `gemini_omni_flash_1_2` | Gemini Omni Flash 1.2 (Google) | 2.25 | 3 s, 360p |
| `wan3_0_prime` | Wan 3.0 Prime (Wan) | 2.5 | 2 s, 480p, audio off |
| `cinematic_studio_video_v2` | Cinema Studio Video (Higgsfield) | 3 | 3 s, std mode, sound off |
| `gemini_omni_flash_1_1` | Gemini Omni Flash 1.1 (Google) | 3 | 3 s, 360p |
| `happy_wan_prime` | Happy Wan Prime (Falcon) | 3 | 2 s, 480p, audio off |
| `kling_4_5_preview` | Kling 4.5 Preview (Kling) | 3 | 3 s, 480p draft |
| `kling_o3_flf` | Kling 3.0 Omni (Frames) (Kling) | 3 | 3 s, std mode, sound off |
| `kling_o3_image_reference` | Kling 3.0 Omni (Kling) | 3 | 3 s, std mode, sound off |
| `minimax_hailuo` | Minimax Hailuo (Hailuo) | 3 | 6 s, 512, variant `minimax` or `minimax-fast` |
| `wan2_7` | Wan 2.7 (Wan) | 3 | 2 s, 720p |
| `kling3_0` | Kling v3.0 (Kling) | 4.5 | 3 s, std mode, sound off |
| `kling3_0_turbo` | Kling 3.0 Turbo (Kling) | 4.5 | 3 s, 720p |
| `kling_4_0_flash` | Kling 4.0 Flash (Kling) | 4.5 | 3 s, 720p |
| `cinematic_studio_video` | Cinema Studio Video (Higgsfield) | 5 | 5 s, sound off (no resolution option) |
| `grok_video_v15` | Grok Video 1.5 (xAI) | 5 | 2 s, 480p |
| `kling2_6` | Kling 2.6 Video (Kling) | 5 | 5 s, sound off (no resolution option) |
| `veo3_1_lite` | Google Veo 3.1 Lite (Google) | 6 | 4 s, audio off (no resolution option) |
| `happy_horse_video` | Happy Horse Video (Happy Horse) | 7.5 | 3 s, 720p |
| `kling4_0` | Kling 4.0 (Kling) | 7.5 | 3 s, 720p |
| `minimax_h3_max` | MiniMax H3 Max (MiniMax) | 7.5 | 5 s, 480p |
| `wan2_6` | Wan 2.6 Video (Wan) | 7.5 | 5 s, 720p |
| `minimax_h3` | MiniMax H3 (MiniMax) | 8 | 4 s, 2K (only option) |
| `seedance_2_5_flash` | Seedance 2.5 Flash (Bytedance) | 8 | 4 s, 480p, audio off |
| `magi_2` | MAGI-2 (Sand AI) | 10 | 4 s, 1080p (only option), audio off |
| `cinematic_studio_video_4_0` | Cinema Studio 4.0 (Higgsfield) | 12 | 4 s, 480p, audio off |
| `seedance_2_0` | Seedance 2.0 (Bytedance) | 12 | 4 s, 480p, audio off |
| `seedance_2_5` | Seedance 2.5 (Bytedance) | 12 | 4 s, 480p draft, audio off |
| `cinematic_studio_3_0` | Cinema Studio Video 3.0 (Higgsfield) | 14 | 4 s, 480p, audio off |
| `cinematic_studio_video_3_5` | Cinematic Studio Video 3.5 | 14 | 4 s, 480p, audio off |
| `veo3_1` | Google Veo 3.1 (Google) | 16 | 4 s, basic quality, `veo-3-1-fast` |
| `flux_3_video` | FLUX 3 Video (Black Forest Labs) | 30 | 5 s, 720p, audio off |

## Image-to-video

34 of the models above also take a first-frame image (role `start_image`), plus one that only works from an image. Credits are the text-only quotes from above; they were not re-quoted with an image.

| MCP model name | Last frame too | Credits | Settings quoted |
|---|---|---|---|
| `grok_video_v15_lite` | no | 1 | 1 s, 480p |
| `grok_video` | no | 1.5 | 1 s (no resolution option) |
| `wan3_0` | yes | 1.5 | 2 s, 480p, audio off |
| `happy_wan` | yes | 2 | 2 s, 480p, audio off |
| `seedance_2_0_mini` | yes | 2 | 4 s, 480p, audio off |
| `gemini_omni_flash_1_2` | yes | 2.25 | 3 s, 360p |
| `wan3_0_prime` | yes | 2.5 | 2 s, 480p, audio off |
| `cinematic_studio_video_v2` | yes | 3 | 3 s, std mode, sound off |
| `gemini_omni_flash_1_1` | yes | 3 | 3 s, 360p |
| `happy_wan_prime` | yes | 3 | 2 s, 480p, audio off |
| `kling_4_5_preview` | yes | 3 | 3 s, 480p draft |
| `kling_o3_flf` | yes | 3 | 3 s, std mode, sound off |
| `minimax_hailuo` | yes | 3 | 6 s, 512, variant `minimax` or `minimax-fast` |
| `wan2_7` | yes | 3 | 2 s, 720p |
| `kling3_0` | yes | 4.5 | 3 s, std mode, sound off |
| `kling3_0_turbo` | no | 4.5 | 3 s, 720p |
| `kling_4_0_flash` | no | 4.5 | 3 s, 720p |
| `cinematic_studio_video` | yes | 5 | 5 s, sound off (no resolution option) |
| `grok_video_v15` | no | 5 | 2 s, 480p |
| `kling2_6` | no | 5 | 5 s, sound off (no resolution option) |
| `veo3_1_lite` | yes | 6 | 4 s, audio off (no resolution option) |
| `happy_horse_video` | no | 7.5 | 3 s, 720p |
| `kling4_0` | yes | 7.5 | 3 s, 720p |
| `minimax_h3_max` | yes | 7.5 | 5 s, 480p |
| `minimax_h3` | yes | 8 | 4 s, 2K (only option) |
| `seedance_2_5_flash` | yes | 8 | 4 s, 480p, audio off |
| `magi_2` | yes | 10 | 4 s, 1080p (only option), audio off |
| `cinematic_studio_video_4_0` | yes | 12 | 4 s, 480p, audio off |
| `seedance_2_0` | yes | 12 | 4 s, 480p, audio off |
| `seedance_2_5` | yes | 12 | 4 s, 480p draft, audio off |
| `cinematic_studio_3_0` | yes | 14 | 4 s, 480p, audio off |
| `cinematic_studio_video_3_5` | yes | 14 | 4 s, 480p, audio off |
| `veo3_1` | no | 16 | 4 s, basic quality, `veo-3-1-fast` |
| `flux_3_video` | yes | 30 | 5 s, 720p, audio off |
| `higgsfield_preset` | no | not quoted | legacy; needs a preset ID, and the quote tool does not support presets |

These take reference images but no first frame: `kling_o3_image_reference`, `wan2_6`.

## Other video

### Motion transfer, people and object replacement, lip-sync

| MCP model name | Model | What it does | Credits | Settings quoted |
|---|---|---|---|---|
| `hf_mult_motion_control` | Genjutsu (Higgsfield) | Transfer motion from a reference video to subjects in reference images | not quoted | needs the source media to quote |
| `hf_mult_motion_control_flash` | Genjutsu Lite (Higgsfield) | Transfer motion from a reference video to subjects in reference images (up to 15 seconds) | not quoted | needs the source media to quote |
| `kling3_0_motion_control` | Kling 3.0 Motion Control | (no description given) | 7* | 3 s, std mode |
| `hf_mult_replace_object` | Genjutsu (Higgsfield) | Replace objects in a source video using reference images | not quoted | needs the source media to quote |
| `hf_mult_replace_object_flash` | Genjutsu Lite (Higgsfield) | Replace objects in a source video using reference images | not quoted | needs the source media to quote |
| `cameo` | Higgsfield Isekai (Higgsfield) | Replace the people in a video with the people in photos, keeping the video's motion, framing and sound. Give your own video of 4-30 seconds and one photo per person, or a Cameo template (preset_id) and its photos. Only use photos of people who agreed to it: the user must own the photos or have the depicted people's permission. | 10* | 4 s |
| `draw_to_video` | Draw To Video | (no description given) | 15.5* | 4 s, 480p, audio off |
| `intone` | Higgsfield Intone (Higgsfield) | Talking-head video: one or two characters speak one to six voice recordings, alone to the camera or to each other, in the room of a location image or one the prompt names; a prompt asking for action, several places or camera work stages it in up to five shots. It runs the voices (2 to 30 seconds in total, the pauses between files not counted) and 2.5 s more, 4 to 30 seconds. With a source video instead of images, the same video comes back with its speaker lip-syncing to one recording, as long as the recording rounded up, 4 to 30 seconds | not quoted | needs the source media to quote |
| `sync_so` | Sync Lipsync 3 | (no description given) | 14.4* | 4 s |

### Video editing and reframing

| MCP model name | Model | What it does | Credits | Settings quoted |
|---|---|---|---|---|
| `kling_video_edit` | Kling 3.0 Omni Edit (Kling) | Edit a source video with text instructions and optional reference images | 4.5* | 3 s, std mode |
| `flux_3_video_edit` | FLUX 3 Video Edit (Black Forest Labs) | Edit a video with a text prompt. Uses the first 15 seconds at most; costs 1 credit per second of the processed clip. | 1 per second | from its description; 15 quoted with no clip (15 s maximum) |
| `reframe` | Reframe | (no description given) | 15.75* | 4 s, 480p |
| `videoshop_edit` | Editing Room Edit (Higgsfield) | Change what a prompt asks for in one video clip of 0.5 to 30 seconds | not quoted | needs the source media to quote |
| `videoshop_relight` | Editing Room Relight (Higgsfield) | Relight one video clip of 0.5 to 30 seconds by placed lights, words or an image | not quoted | needs the source media to quote |
| `videoshop_camera_move` | Editing Room Camera Move (Higgsfield) | Re-film one video clip of 0.5 to 30 seconds with a camera move or a new angle | not quoted | needs the source media to quote |
| `videoshop_genjutsu` | Editing Room Genjutsu (Higgsfield) | Swap an object in one video clip of 0.5 to 30 seconds for one from images | not quoted | needs the source media to quote |

### Upscaling, cleanup and utilities

| MCP model name | Model | What it does | Credits | Settings quoted |
|---|---|---|---|---|
| `video_background_remover` | Video Background Remover | (no description given) | 1* | no clip length given |
| `sam_3_video` | Remove Background | (no description given) | not quoted | quote tool returned a 500 error |
| `bytedance_video_upscale` | Bytedance Video Upscale | (no description given) | 1* | 1080p, no clip length given |
| `video_upscale` | Video Upscale | (no description given) | 2* | no clip length given |
| `topaz_video` | Topaz | (no description given) | not quoted | quote tool does not support this model |
| `topaz_hyperion_2_5` | Topaz Hyperion 2.5 (topaz) | Convert SDR video to HDR while preserving the source dimensions and frame rate. | not quoted | needs the source media to quote |
| `video_deflicker` | Video Deflicker | (no description given) | 2* | no clip length given |
| `fps_boost` | FPS Boost | Increase video frame rate with ByteDance or Topaz | not quoted | needs the source media to quote |
| `depth_anything_video` | Depth Anything Video (Depth Anything) | Generate a depth map from a source video | not quoted | needs the source media to quote |

### Dubbing and voice (video in, video out)

| MCP model name | Model | What it does | Credits | Settings quoted |
|---|---|---|---|---|
| `dubbing` | dubbing | (no description given) | 12* | 4 s, default engine |
| `voice_change` | voice_change | (no description given) | 1* | 4 s |

### Ads, marketing and Property Studio

| MCP model name | Model | What it does | Credits | Settings quoted |
|---|---|---|---|---|
| `marketing_studio_video` | Marketing Studio (Higgsfield) | One-click product ads, TikTok/Reels ready | 42 | 12 s (minimum), 480p, audio off |
| `marketing_studio_v2_video` | Marketing Studio Video (Higgsfield) | Marketing Studio V2 motion and UGC product videos, and the Product Link, Ad Reference and App video tools | 12 | `video_mode`, 4 s, 480p, audio off. Other types differ: `2d_motion` 5 s = 29.8, `ugc` 4 s = 31.98 |
| `marketing_studio_v2_reference2video` | Marketing Studio Reference Video (Higgsfield) | Recreate a reference video with your own character and product | 57.84* | 4 s (no resolution option) |
| `ad_multiplier` | Ad Multiplier (Higgsfield) | Ad Multiplier video generation powered by Seedance 2.5 | 12 | 4 s, 480p, audio off |
| `ad_multiplier_v2` | Ad Multiplier Recreate (Higgsfield) | Recreate a 4-30 second source ad as a new ad for another audience, language, product, cast or setting, keeping its structure, beats and pacing, or regenerate only its hook, its CTA or both and stitch them back into the source. Everything is decided from the video, the images and the prompt: the backend analyzes the source, classifies the images and writes the generation prompt. | not quoted | needs the source media to quote |
| `realtor_studio_video` | Property Studio video (Higgsfield) | Property Studio walkthrough and close-up clips, made only in the Property Studio flow; not a general video model | 12 | 4 s, 480p, audio off |
| `realtor_studio_video_lite` | Property Studio video (Higgsfield) | Property Studio Lite film clips, made only in the Property Studio flow; not a general video model | 10 | 4 s, 1080p (only option), audio off |

Several text-to-video models also edit or extend video, through a `mode` setting: `happy_wan`, `gemini_omni_flash_1_2`, `gemini_omni_flash_1_1`, `happy_wan_prime`, `kling_4_0_flash`, `kling4_0`, `seedance_2_5_flash`, `cinematic_studio_video_4_0`, `seedance_2_5`.

## Image

| MCP model name | Model | What it does |
|---|---|---|
| `gpt_image_2_6` | GPT Image 2.6 (OpenAI) | GPT Image 2.6 Sunburst image generation and editing, GIF and SVG output |
| `gpt_image_2_6_flare` | GPT Image 2.6 Flare (OpenAI) | GPT Image 2.6 Flare image generation and editing, GIF and SVG output |
| `nano_banana_2_1` | Nano Banana 2.1 (Google) | Nano Banana 2.1 image generation with image and video references |
| `nano_banana_3` | Nano Banana 3 (Google) | Nano Banana 3 image generation and editing with image and video references |
| `soul_2` | Higgsfield Soul 2.0 (Higgsfield) | Realistic UGC, fashion editorial and character generation |
| `seedream_5_5` | Seedream 5.5 (Bytedance) | Image generation and editing with PNG output and optional transparent background |
| `recraft_v4_1` | Recraft V4.1 (Recraft) | V4.1 image generation with selectable model_type for standard exploration, vector logos/icons, utility product shots/mockups, and utility_vector brand assets |
| `soul_cinematic` | Soul Cinema (Higgsfield) | Cinema-grade stills and concept art |
| `gpt_image_2` | GPT Image 2 (OpenAI) | Next-gen GPT Image model with 1k/2k/4k resolution and low/medium/high quality tiers |
| `cinematic_studio_2_5` | Cinema Studio Image 2.5 (Higgsfield) | Cinematic stills, up to 4K resolution |
| `marketing_studio_image` | Marketing Studio Image (Higgsfield) | One-click product image ads for social campaigns |
| `ms_image` | DTC Ads (Higgsfield) | DTC ad image generation with brand-kit-aware prompts, avatars, products, and curated ad formats |
| `image_auto` | Auto (Higgsfield) | Auto-selects the best image model based on prompt intent |
| `soul_cast` | Soul Cast (Higgsfield) | Consistent cinematic character identity |
| `soul_location` | Soul Location (Higgsfield) | Environment and location generation |
| `soul_v2` | Higgsfield Soul 2.0 (Higgsfield) | Realistic UGC, fashion editorial and character generation |
| `z_image` | Z Image (Tongyi-MAI) | Super fast, stylized text-to-image |
| `nano_banana` | Nano Banana (Google) | Realistic images, budget-friendly |
| `nano_banana_pro` | Nano Banana Pro (Google) | Ultimate quality, text and diagrams |
| `nano_banana_2_shots` | Nano Banana Pro | (no description given) |
| `nano_banana_2` | Nano Banana 2 (Google) | Fast, next-gen high-quality images |
| `nano_banana_2_lite` | Nano Banana 2 Lite (Google) | Lite next-gen high-quality images |
| `seedream_v4_5` | Seedream 4.5 (Bytedance) | 4K output, precise control, transformations |
| `flux_2` | FLUX.2 (Black Forest Labs) | Multiple model variants (pro, flex, max), precise prompt adherence |
| `flux_2_pro_outpaint` | FLUX.2 Pro Outpaint (Black Forest Labs) | Expands an image beyond its borders with FLUX.2 [pro]: per-side pixel expansion painted as a coherent, seamless scene extension. Negative values crop that side instead; an all-crop request is served locally for free without the model. |
| `flux_3_image` | FLUX 3 Image (Black Forest Labs) | FLUX 3 image generation and editing with up to ten reference images |
| `flux_3_1_image` | FLUX 3.1 Image (Black Forest Labs) | FLUX 3.1 image generation and editing with up to ten reference images, a mask for local edits and bounding boxes for placement |
| `flux_kontext` | Flux Kontext (Black Forest Labs) | Context-aware editing and style transfer |
| `kling_omni_image` | Kling O1 Image (Kling) | Versatile photorealistic generation |
| `kling_image_4_0` | Kling Image 4.0 (Kling) | Image generation and editing with image references and elements |
| `gpt_image_2_5` | GPT Image 2.5 (OpenAI) | GPT Image 2.5 generation and editing with Flare and Sunburst variants |
| `soul_cinema_studio` | soul_cinema_studio | (no description given) |
| `seedream_v5_lite` | Seedream 5.0 Lite (Bytedance) | Visual reasoning, instruction-based editing |
| `seedream_5_0_flash` | Seedream 5.0 Flash (Bytedance) | Fast image generation and instruction-based editing, up to 2K |
| `seedream_v5_pro` | Seedream 5.0 Pro (Bytedance) | Pro-tier visual reasoning, instruction-based editing, up to 2K |
| `3d_jutsu_angles` | 3D Jutsu Angles (Bytedance) | 3D Jutsu Angles powered by Seedream 5.0 Pro |
| `grok_image` | Grok Image (xAI) | Expressive, high-contrast generation and editing |
| `grok_image_2_0` | Grok Image 2.0 (xAI) | Next-generation image creation and editing from xAI |
| `ideogram_4_5` | Ideogram 4.5 (Ideogram) | Ideogram 4.5 image generation and transformation with up to five source images |
| `ideogram_4_6` | Ideogram 4.6 (Ideogram) | Ideogram 4.6 image generation, references and masked editing at 2K or 4K |
| `ideogram_4_6_precise_edit` | Ideogram 4.6 Precise Edit (Ideogram) | Ideogram 4.6 Precise Edit with original canvas preservation and context windows |
| `ideogram_vector` | Ideogram Vector (Ideogram) | Generate SVG images or vectorize an existing image with Ideogram Vector |
| `recraft_v4_styles` | Recraft V4 Styles (Recraft) | Generate images using your saved, ready Recraft style. |
| `image_background_remover` | Image Background Remover | (no description given) |
| `outpaint` | Outpaint | (no description given) |
| `minimax_h3_image` | MiniMax H3 Image (MiniMax) | Image generation and editing with up to sixteen reference images |
| `topaz_image` | Topaz | (no description given) |
| `topaz_image_generative` | Topaz | (no description given) |
| `image_decompose` | Image Decompose | (no description given) |
| `image_command` | Image Command (Higgsfield) | Runs a Higgsfield image command such as polish on one photo. Higgsfield writes the prompt from the command's own recipe and generates one image, so the caller never writes a prompt or picks settings. Use it only when the user invokes the command (/polish), with one request per photo. |
| `bytedance_image_upscale` | Bytedance Image Upscale | (no description given) |
| `cinematic_studio_image` | Cinematic Studio Image | (no description given) |
| `marketing_studio_2_image` | Marketing Studio Product Shot (Higgsfield) | Marketing Studio product shots, posters, and ad creatives |
| `cinematic_studio_soul_cast` | Cinematic Studio Soul Cast | (no description given) |
| `cinematic_studio_soul_location` | Cinematic Studio Soul Location | (no description given) |
| `realtor_studio_still` | Property Studio still (Higgsfield) | Property Studio stills, made only in the Property Studio flow; not a general image model |
| `realtor_studio_still_5_5` | Property Studio still (Higgsfield) | Property Studio stills on Seedream 5.5, made only in the Property Studio flow; not a general image model |
| `realtor_studio_render_still` | Property Studio room picture (Higgsfield) | Property Studio room pictures and shot frames, made only in the Property Studio flow; not a general image model |

## Audio

| MCP model name | Model | What it does |
|---|---|---|
| `audio_dubbing` | Audio Dubbing (ElevenLabs) | Dub an audio file into another language |
| `seed_audio` | Seed Audio 1.0 (ByteDance) | Text-to-audio, with an optional voice, audio or image reference |
| `seed_audio_1_5` | Seed Audio 1.5 (ByteDance) | Audio generation, video translation and stem separation |
| `qwen_audio_tts` | Qwen Audio 3.0 TTS Flash (Alibaba Cloud) | Text-to-speech with a preset or cloned voice |
| `elevenlabs_v4` | Eleven v4 (ElevenLabs) | Speech with up to 10 voices |
| `elevenlabs_v4_turbo` | Eleven v4 Turbo (ElevenLabs) | Speech with one voice |
| `elevenlabs_music_v2` | ElevenLabs Music v2 (ElevenLabs) | Music from a prompt or lyrics |
| `elevenlabs_music_v2_5` | ElevenLabs Music v2.5 (ElevenLabs) | Music from a prompt or lyrics |
| `sonilo_music` | Sonilo Music (FAL) | Text-to-music; game pipeline only |
| `mirelo_text_to_audio` | Mirelo Text to Audio (FAL) | Sound effects; game pipeline only |
| `inworld_text_to_speech` | Inworld Text to Speech (FAL) | Text-to-speech; game pipeline only |
| `text2speech_v2` | Text to Speech V2 (Higgsfield) | Text-to-speech with a choice of engine |
| `realtor_studio_voice` | Property Studio voice (Higgsfield) | Property Studio narration only |

## 3D (also in the list)

| MCP model name | Model | What it does |
|---|---|---|
| `sam_3_3d` | SAM 3 3D Objects (Meta) | Lift a single image of an object into a textured 3D GLB mesh |
| `image_to_3d` | Image to 3D (Meshy) | Single image to 3D GLB mesh with optional texturing, PBR, rigging, and animation |
| `multi_image_to_3d` | Multi-Image to 3D (Meshy) | 1-4 images of the same subject to 3D GLB mesh. More views = better geometric accuracy. Supports texturing, rigging, animation |
| `3d_rigging` | 3D Rigging (Meshy) | Rig an existing 3D model URL with a skeleton, optionally applying a pre-canned animation |
| `meshy_image_to_3d` | Image to 3D (Meshy) | Single image to 3D GLB mesh with optional texturing, PBR, rigging, and animation |
| `meshy_multi_image_to_3d` | Multi-Image to 3D (Meshy) | 1-4 images of the same subject to 3D GLB mesh. More views = better geometric accuracy. Supports texturing, rigging, animation |
| `meshy_rigging` | 3D Rigging (Meshy) | Rig an existing 3D model URL with a skeleton, optionally applying a pre-canned animation |
| `sam_3_3d_body` | 3D Body (Meta) | Reconstruct human body shape and pose as a GLB model from one image |
| `tripo_3d` | Text to 3D | (no description given) |
| `tripo_h3_1_image_to_3d` | Tripo H3.1 Image to 3D (Tripo) | Generate a Tripo H3.1 GLB model from one image |
| `tripo_h3_1_multiview_to_3d` | Tripo H3.1 Multiview to 3D (Tripo) | Generate a Tripo H3.1 GLB model from 2 to 4 ordered views |
| `tripo_p2_image_to_3d` | Tripo P2 Image to 3D (Tripo) | Generate a Tripo P2 3D model from one image; output may be GLB or FBX |
| `hunyuan3d_v3_image_to_3d` | Hunyuan3D v3 Image to 3D (Tencent) | Generate a Hunyuan3D v3 GLB model from one image or multiple views |
| `meshy_v6_text_to_3d` | Meshy 6 Text to 3D (Meshy) | Generate a Meshy 6 GLB model from a text prompt |
| `hunyuan3d_v3_1_text_to_3d` | Hunyuan 3D v3.1 Text to 3D (Tencent) | Generate a Hunyuan 3D v3.1 GLB model from a text prompt |
| `hyper3d_rodin_v2_image_to_3d` | Hyper3D Rodin Gen-2 Image to 3D (Hyper3D) | Hyper3D Rodin Gen-2: detailed textured GLB from one to five images of the same subject, in quads or triangles, with an optional 4K HighPack |
| `hyper3d_rodin_v2_5_image_to_3d` | Hyper3D Rodin Gen-2.5 Image to 3D (Hyper3D) | Hyper3D Rodin Gen-2.5: textured GLB from one to five images of the same subject at a chosen detail tier, up to 2M triangles, with an optional 4K HighPack |
| `hyper3d_rodin_v2_5_text_to_3d` | Hyper3D Rodin Gen-2.5 Text to 3D (Hyper3D) | Hyper3D Rodin Gen-2.5: textured GLB from a text prompt at a chosen detail tier, up to 2M triangles, with an optional 4K HighPack |
| `hyper3d_rodin_v2_5_fast_image_to_3d` | Hyper3D Rodin Gen-2.5 Fast Image to 3D (Hyper3D) | Hyper3D Rodin Gen-2.5 Fast: quick, cheap GLB from one to five images of the same subject, up to 20K faces |
| `hyper3d_rodin_v2_5_fast_text_to_3d` | Hyper3D Rodin Gen-2.5 Fast Text to 3D (Hyper3D) | Hyper3D Rodin Gen-2.5 Fast: quick, cheap GLB from a text prompt, up to 20K faces |
| `meshy_v7_retexture` | Meshy 7 Retexture (Meshy) | Meshy 7 Retexture: repaint an existing 3D model from a text prompt or a reference image, at 2K, 4K or 8K, with optional PBR maps |
| `meshy_v6_lite_retexture` | Meshy 6 Lite Retexture (Meshy) | Meshy 6 Lite Retexture: repaint an existing 3D model with a 2K texture from a text prompt or a reference image, with optional PBR maps |
| `tripo_remesh` | Tripo Remesh (Tripo) | Tripo Remesh: rebuild the topology of an existing 3D model at a chosen face count, in triangles (GLB) or quads (FBX) |
| `tripo_segment` | Tripo Segment (Tripo) | Tripo Segment: split an existing 3D model into separate named parts in one GLB |
| `hunyuan3d_v3_1_image_to_3d` | Hunyuan 3D v3.1 Image to 3D (Tencent) | Hunyuan3D 3.1 Pro: detailed GLB from one image or up to eight views of the same subject, up to 1.5M faces, with optional PBR maps |
| `trellis_2_image_to_3d` | TRELLIS 2 Image to 3D (Microsoft) | TRELLIS 2: textured GLB from one image in under a minute, at a chosen resolution and vertex count |
| `hunyuan_motion` | Hunyuan Motion (Tencent) | Hunyuan Motion: a human motion clip from a text prompt, as an FBX animation on a standard SMPL-H skeleton with a placeholder character |
| `hyper3d_lowpoly_image_to_3d` | Hyper3D Low Poly Image to 3D (Hyper3D) | Hyper3D Low Poly: low-poly GLB from one to five images of the same subject at a chosen face count, with optional PBR textures and a skeleton |
| `hyper3d_lowpoly_text_to_3d` | Hyper3D Low Poly Text to 3D (Hyper3D) | Hyper3D Low Poly: low-poly GLB from a text prompt at a chosen face count, with optional PBR textures and a skeleton |
| `hyper3d_lowpoly_mesh_to_3d` | Hyper3D Low Poly Mesh to 3D (Hyper3D) | Hyper3D Low Poly: rebuild an existing 3D model as a low-poly GLB at a chosen face count, keeping its texture, with an optional skeleton |
| `idol_max_image_to_3d` | IDOL Max Image to 3D (Sperid Labs) | IDOL Max: game-ready textured GLB (30k triangles) from one image, with an optional skeleton and walk, run, jump and idle clips |
| `idol_max_turbo_image_to_3d` | IDOL Max Turbo Image to 3D (Sperid Labs) | IDOL Max Turbo: faster and cheaper game-ready textured GLB (30k triangles) from one image, with an optional skeleton and walk, run, jump and idle clips |
| `meshy_v7_image_to_3d` | Meshy 7 Image to 3D (Meshy) | Meshy 7 image-to-3D GLB with optional texturing, PBR, rigging, and animation |
| `meshy_t2_image_to_3d` | Meshy T2 Image to 3D (Meshy) | Meshy T2 Smart Topology: low-poly triangle GLB from one image at a chosen face count, with optional texturing, PBR, rigging, and animation |
| `meshy_t2_text_to_3d` | Meshy T2 Text to 3D (Meshy) | Meshy T2 Smart Topology: low-poly triangle GLB from a text prompt at a chosen face count |
| `meshy_n1_retexture` | Meshy N1 Retexture (Meshy) | Meshy N1 Retexture: repaint an existing 3D model with a seamless 2K base color taken from one to four reference images |
| `meshy_multi_animation` | Meshy Multi Animation (Meshy) | Meshy Multi Animation: rig a humanoid 3D model once and get up to ten animation clips from the Meshy library, each as its own animated model |
| `meshy_v7_1_image_to_3d` | Meshy 7.1 Image to 3D (Meshy) | Meshy 7.1 image-to-3D GLB with optional texturing, PBR, rigging, and animation |
| `meshy_v7_1_multi_image_to_3d` | Meshy 7.1 Multi-Image to 3D (Meshy) | Meshy 7.1 GLB from 1-4 images of the same subject. More views = better geometric accuracy. Supports texturing, PBR, rigging, and animation |
| `meshy_v7_1_text_to_3d` | Meshy 7.1 Text to 3D (Meshy) | Generate a Meshy 7.1 GLB model from a text prompt |
| `meshy_t2_5_image_to_3d` | Meshy T2.5 Image to 3D (Meshy) | Meshy T2.5 Smart Topology: low-poly triangle GLB from one image at a chosen face count, with optional texturing, PBR, rigging, and animation |
| `meshy_t2_5_text_to_3d` | Meshy T2.5 Text to 3D (Meshy) | Meshy T2.5 Smart Topology: low-poly triangle GLB from a text prompt at a chosen face count |
