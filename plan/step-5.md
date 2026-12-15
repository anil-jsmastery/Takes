# Step 5: Gallery from the database

**Goal:** every take ever made shows up in the gallery, read from Neon. That includes takes made by the script, and later by MCP.

## Do

1. On the server, load the takes, newest first, 24 per page.
2. Show a card for each take:
   - **Preview:** a muted video preview that plays on hover. If it has no result yet, show a status placeholder.
   - **Badges:**
     - Status badge.
     - **Source badge:** `API` / `MCP` / `CLI`, each in its own colour.
     - Kind: the take's `kind`, e.g. text-to-video or video-extend.
   - **Text:**
     - Prompt, shortened to 2 lines.
     - The model's short name.
     - "Took Xm Ys".
     - Expiry: "Expires in N days". When `expiresAt` has passed, "Expired", with a greyed-out preview.
   - **Error:** for `failed` / `nsfw` / `error`, the error message. For `nsfw`, add "Blocked by moderation, not charged".
3. Takes that aren't finished keep polling: reuse the step 4 hook on each card that is not final.
4. Clicking a card opens a dialog with:
   - the full prompt
   - the exact `input` JSON
   - the request ID
   - all timestamps
   - a "Copy video URL" button
   - an "Open on Higgsfield's CDN" link
5. Actions in the dialog:
   - **Reuse settings:** fills the form with this take's model, prompt and input.
   - **Delete:** asks for confirmation. If the take is `source = 'api'`, has a `requestId` and is final, calls `remove(requestId)` at Higgsfield, then deletes the row. MCP and CLI takes are deleted from our database only. If Higgsfield returns 409 (still running), say so and keep the row.
6. Show a small total in the gallery header: "N takes · $X estimated", the sum of `estimatedUsd`.

## Done when

- The step 3 and step 4 videos both show, with an `API` badge.
- Delete works, and refuses while a take is still running.
- No paid generations are needed for this step.
