---
description: Add a Higgsfield video model to Takes from its docs page
argument-hint: <docs file in docs/higgsfield/, or a model path>
---

Add the Higgsfield video model in `$ARGUMENTS` to the app.

Most models are already there: `npm run models:sync` adds every path in `notes/api-vs-mcp/api-models.md`. For a new model, the best way is to add a row with its path to that table and run the sync. Use the steps below only when the sync can't read its page.

1. Read the model's page.
   - If the argument is a file in `docs/higgsfield/`, read that file.
   - If it is a model path, look for its page in `docs/higgsfield/`. If the page isn't there, ask Anil to save it there with the console's "Copy for agent".
   - If Anil agrees, you may also look the model up with the `higgsfield` MCP's model-explore tool. Never generate anything with it.
2. Write `models/<slug>.json` following the format in `plan/step-4.md`:
   - `path`, `label`, `kind` (the last part of the path)
   - `docs` (the page file)
   - `schema`: copied exactly from the page; never invent fields
   - `cheap`: shortest duration, lowest resolution, audio off
   - `pricing`: the rates from the page's Pricing section, e.g. `{ "usdPerSecond": { "480p": 0.05 }, "inputSecondsBilled": true }`. The keys must match the schema's `resolution` (or `mode`) values. `pricingSchema` in `lib/model-types.ts` explains every field, such as other rates with audio or with an input video. If the page has no price, leave `pricing` out; the app then uses the free estimate.
3. **Video only.** If the model doesn't output video, stop and say so.
4. If the page says the model needs sales access, or isn't available through the API, still add the file, but with `"access": "<what the page says>"` and `"hidden": true`. It then stays out of the model menus.
5. Run `npm run models:check`, `npx tsc --noEmit` and `npm run build`. Tell Anil the model's fields and its cheapest settings. Generate nothing.
