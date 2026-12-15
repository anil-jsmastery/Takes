# Higgsfield model pages

Takes works with any Higgsfield **video** model. Claude Code turns each page saved here into a model file in `models/`. The form then builds itself from that model's fields, and unknown fields are rejected by Higgsfield with a 422.

**To save a page:** open the model in the Higgsfield console, click **"Copy for agent"**, and paste the text into a file here.

**To add a model later:** save its page here, then run `/add-model docs/higgsfield/<file>.md` in Claude Code.

## Starter set (save these before step 4)

| File | Model path | Kind |
|---|---|---|
| `minimax-h3-lite-t2v.md` | `minimax/h3-lite/text-to-video` | text → video (cheapest) |
| `seedance-2-5-t2v.md` | `bytedance/seedance-2.5/text-to-video` | text → video (best) |
| `seedance-2-5-i2v.md` | `bytedance/seedance-2.5/image-to-video` | image → video |

## Good next ones (any time)

Check each model's exact path in the console.

| Model | Kind |
|---|---|
| Happy Wan video-edit (`alibaba/happy-wan/video-edit`), save as `happy-wan-edit.md` | edit a finished take, cheapest edit model |
| Seedance 2.5 video-extend | extend a finished take |
| Seedance 2.5 video-edit | edit a finished take |
| Seedance 2.5 reference-to-video | keep a subject consistent from reference images |
| Kling 4.5 Preview | long clips, up to about 45 s |
| Happy Wan | long clips with sound, up to about 45 s |
| Genjutsu motion transfer | copy motion from one video onto another subject |
| Cinema Studio 4.0 | cinematic shots |

The Seedance 2.5 pages are also public, at `https://docs.higgsfield.ai/docs/models/seedance-2-5/<text-to-video|image-to-video|reference-to-video|video-edit|video-extend>.md`.
