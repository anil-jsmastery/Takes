# Step 15: All API video models

**Goal:** every Higgsfield API video model is in the menu on `/`, built from its docs page by a script. Nothing is generated.

## 1. `npm run models:sync` (`scripts/sync-models.ts`)

- The list of models is `notes/api-vs-mcp/api-models.md`, plus any model path in https://docs.higgsfield.ai/docs/llms.txt that is missing there.
- For each path: fetch `https://dash.higgsfield.ai/models/<path>/llms.txt`, save it as `docs/higgsfield/<slug>.md`, and write `models/<slug>.json`.
  - A 404 there falls back to the docs site (`https://docs.higgsfield.ai/docs/models/<family>/<kind>.md`). MiniMax H3 is only there.
  - A path that already has a model file keeps its slug, so nothing is duplicated. A new slug is the path with dashes.
- `kind` is the last part of the path that names a kind (some paths end in `/fast`, `/pro` or `/v1.0`).
- `schema` is copied exactly. `cheap` is the shortest duration, lowest resolution or mode, and audio off.
- `pricing` comes from the page's "Pricing" section (`lib/price-text.ts`). A text we can't read for certain gives no price, never a guess.
- `access` is set when there is no page or schema, or when the page or our list says "contact sales".
- `choices` names the values of a field whose IDs come from Higgsfield (the styles of Genjutsu Restyle). It needs `HF_CREDENTIALS`; the call is free.
- Skipped: `finalize-draft` endpoints (they need a draft id) and `workflows/*` (they have no docs page).
- One request at a time with a pause. It stops after 3 failed pages in a row.
- It prints what was added, updated, unchanged and skipped. `-- --offline` rebuilds the model files from the saved pages.

## 2. Model menu

- One searchable menu (shadcn Combobox) with two groups:
  - **Create:** text, image, reference and first/last frame to video
  - **Edit this video:** video-edit, video-extend, motion-transfer, motion-control, object-swap, restyle
- Each item: "label · kind · from $X".
- A model with an access note or without a price is disabled. Its reason shows on hover.
- The default stays MiniMax H3 Lite text-to-video.

## 3. Forms and prices

- The schema helper understands `if`/`then`/`else`, `not`, `allOf` and `multipleOf`, which the new schemas use.
- The form has a control for lists and for lists of objects (multi-shot prompts).
- Video fields on `/` have a "Use the video on top" switch, because the server only accepts our own videos.
- The live price: the estimate's dollar amount, then the rates in its text, then the model file.
- `npm run models:check` tests every model file: fields, media, a valid sample input and the live price. It only calls the free estimate endpoint.

## Done when

- `models:check` has no problems, or each one is reported.
- Lint, types and build pass.
- Committed as "step 15: all API video models". Nothing was generated.
