# Step 4: Any video model, text-to-video first

**Goal:** the app works with **any** Higgsfield video model. Each model is one JSON file built from its docs page. The form builds itself from that file, so adding a model never needs new UI code. This step proves the setup with text-to-video.

If an earlier version of this step made a hard-coded `lib/models.ts`, replace it with this registry.

## Do

1. **Model registry.** Each model is a file `models/<slug>.json`:

   ```json
   {
     "path": "minimax/h3-lite/text-to-video",
     "label": "MiniMax H3 Lite",
     "kind": "text-to-video",
     "docs": "docs/higgsfield/minimax-h3-lite-t2v.md",
     "schema": { "...": "the model's input JSON Schema, copied from its docs page" },
     "cheap": { "...": "the cheapest valid input values, for defaults" }
   }
   ```

   - `kind` is free text taken from the model path's last part, e.g. `text-to-video`, `image-to-video`, `reference-to-video`, `video-edit`, `video-extend` or `motion-transfer`.
   - Copy the schema exactly from the docs page. Never invent a field. If a page has no JSON schema, build it from the page's parameter table and set `"schemaFrom": "page-text"`.
   - `lib/models.ts` loads every `models/*.json` file and validates its shape with zod.
   - The model menu groups models by `kind`.
2. **Create a model file for every page in `docs/higgsfield/`**, using the same rules as `/add-model`.
3. **Form built from the schema** (`components/model-form.tsx`):

   | Schema field | Form control |
   |---|---|
   | `string` named `prompt` / `negative_prompt` | textarea |
   | other `string` | input |
   | `enum` | select |
   | `integer` / `number` with min/max | number input showing its range |
   | `boolean` | switch |
   | name ends in `_url` or `_urls` | media picker; shows "Connects in step 7" until then |

   - Required fields are marked.
   - Defaults come from `cheap`, then from the schema `default`.
   - **"Advanced: edit JSON".** A toggle shows the exact request body as editable JSON, checked against the schema, so any field can be set.
   - Send **only** fields in the schema. Leave out empty optional fields.
4. **Server action `createTake`:**
   1. Check the input against the model's schema.
   2. Insert a row with status `submitting`, `kind`, `model` and a new `idempotencyKey`.
   3. Call `submit` and save `requestId`, `statusUrl`, the returned status and `submittedAt`.
   4. If submit fails, save `status = error` and the message. Never retry automatically.
5. **Route handler `GET /api/generations/[id]`:**
   - Load the row and return it if its status is final.
   - If `checkedAt` is less than 2 s ago, return the row as it is.
   - Otherwise call `getStatus`, update `status`, `resultUrl`, `expiresAt`, `error`, `checkedAt` and `completedAt` (when final), and return the row.
6. **Polling hook:** every 3 s until final. After 10 min, every 15 s, with "Still working, videos can take several minutes".
7. **Current take panel** under the form:
   - status badge, elapsed time and the model
   - when completed: a `<video controls>` player, "Took 2m 14s" and "Expires in 6 days"
   - the take id stays in the URL (`?take=<id>`), so a reload keeps polling
8. Ask Anil to add `TAKES_DAILY_LIMIT_USD=2` to `.env.local` if it's missing. It is enforced in step 6.

## Done when

- The menu lists every model file, and switching models changes the form fields.
- **Ask before generating**, and say the estimated cost.
- Anil makes one text-to-video with the cheapest model, and it plays.
- Reloading mid-generation doesn't lose the take.
- Add one line to `notes/eval-log.md`: model, settings, seconds to complete and cost.
