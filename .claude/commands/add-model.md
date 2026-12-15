---
description: Add a Higgsfield video model to Takes from its docs page
argument-hint: <docs file in docs/higgsfield/, or a model path>
---

Add the Higgsfield video model in `$ARGUMENTS` to the app.

1. Read the model's page.
   - If the argument is a file in `docs/higgsfield/`, read that file.
   - If it is a model path, look for its page in `docs/higgsfield/`. If the page isn't there, ask Anil to save it there with the console's "Copy for agent".
   - If Anil agrees, you may also look the model up with the `higgsfield` MCP's model-explore tool. Never generate anything with it.
2. Write `models/<slug>.json` following the format in `plan/step-4.md`:
   - `path`, `label`, `kind` (the last part of the path)
   - `docs` (the page file)
   - `schema`: copied exactly from the page; never invent fields
   - `cheap`: shortest duration, lowest resolution, audio off
   - `pricing`: only when the free estimate (`POST /estimate/<path>`) answers with text instead of a `usd` number. Copy the per-second rates from the page's Pricing section: `{ "usdPerSecond": { "480p": 0.05 }, "inputSecondsBilled": true }`. The keys must match the schema's `resolution` values. Set `inputSecondsBilled` to true only when the page says input video seconds are charged too. If the page has no per-second price, leave `pricing` out; the app then shows "Price unknown" unless it can read the rates in the estimate's sentence.
3. **Video only.** If the model doesn't output video, stop and say so.
4. If the page says the model needs sales access, or isn't available through the API, still add the file, but with `"access": "<what the page says>"`. The form then shows that note.
5. Run `npx tsc --noEmit` and `npm run build`. Tell Anil the model's fields and its cheapest settings. Generate nothing.
