# Step 3: Higgsfield client + first video

**Goal:** prove the API key works. Generate one cheap video from a script and save it as a take.

## Do

1. Read the Higgsfield docs pages listed in CLAUDE.md:
   - quickstart
   - auth
   - requests
   - polling
   - billing
   - errors

   Also read `docs/higgsfield/minimax-h3-lite-t2v.md`.
2. Write `lib/higgsfield-core.ts` with plain `fetch`. Then add `lib/higgsfield.ts`, which starts with `import "server-only"` and re-exports the core.
   - It reads `HF_CREDENTIALS` (the key copied from the console, "id:secret") and sends it as `Authorization: Key <HF_CREDENTIALS>`. If the value has no colon, still send it as is, and note in `notes/eval-log.md` that the console gave one key while the docs describe an ID and a secret. Fail with a clear message if it is missing.
   - Functions:
     - `submit(modelPath, input, { idempotencyKey })`: returns `{ requestId, statusUrl, cancelUrl, status }`.
     - `getStatus(requestId)`: returns `{ status, resultUrl, expiresAt, error, raw }`. It reads `video.url`, then `images[0].url`, then the audio URL.
     - `cancel(requestId)` and `remove(requestId)` (DELETE).
     - `estimate(modelPath, input)`: use the cost estimate endpoint from the billing docs. If the docs don't describe it, return `null` and note it in `notes/eval-log.md`.
   - A typed `HiggsfieldError` with `status`, `code` and a short, human-readable message for 401, 402, 403, 422 and 429. For 429, include `Retry-After`.
3. Write `scripts/hf-smoke.ts`. It imports `lib/higgsfield-core.ts`, not the server-only file. Add the script `hf:smoke`: `node --env-file-if-exists=.env.local --import tsx scripts/hf-smoke.ts`. The script:
   - calls `estimate` and prints the cost
   - submits `minimax/h3-lite/text-to-video` with the prompt "a cozy developer desk at night, neon monitor glow, slow camera push-in", using the cheapest settings from its page (shortest duration, lowest resolution, audio off)
   - polls every 2 s, multiplying the wait by 1.5 each time, up to 10 s between polls
   - prints each status change with the seconds since submit
   - saves the take to the `generations` table (kind `text-to-video`, source `api`)
   - writes the raw final JSON to `notes/hf-smoke.json`
4. Ask Anil to add these lines to `.env.local` (values from the Higgsfield console):

   ```
   HF_CREDENTIALS=
   ```

   Add both names to `.env.example`.
5. **Ask before running.** Tell Anil the estimate; a 5 s clip is about $0.13. Then run `npm run hf:smoke`.

## Done when

- The script prints `completed` with a video URL and the total seconds.
- The row is in the database (check with the Neon MCP).
- `notes/hf-smoke.json` shows the real response shape. Does it include `expires_at`?
- Add one line to `notes/eval-log.md`: time to the first video, and anything surprising.