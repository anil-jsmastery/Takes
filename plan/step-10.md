# Step 10 (optional): Webhooks instead of polling

**Goal:** Higgsfield tells us when a take is done, so we don't have to keep asking. This needs a public HTTPS URL: either a deploy, or a tunnel such as ngrok while testing.

Read https://docs.higgsfield.ai/docs/how-to/webhooks.md first.

## Do

1. Install `standardwebhooks` and pin its exact version.
2. Ask Anil to add two lines to `.env.local`:
   - `HF_WEBHOOK_SECRET=`: the `whsec_...` secret from the Higgsfield console
   - `PUBLIC_BASE_URL=`: the app's public HTTPS address
3. On submit, add `?hf_webhook=<urlencoded PUBLIC_BASE_URL/api/webhooks/higgsfield>` to the generation URL.
4. Add the route `POST /api/webhooks/higgsfield`:
   - Verify the signature on the **raw** body. Answer 401 if it doesn't verify.
   - Skip deliveries we've already seen (use the `webhook-id` header).
   - Update the row from `request_id`. The result URL is at `payload.video.url` / `payload.images[0].url`, which is a different place than in the status response.
   - Answer within 10 s.
5. Keep browser polling as a fallback, but slow it down to every 15 s when webhooks are on.
6. Log the real webhook payload once to `notes/hf-webhook.json`, and note any mismatch with the docs in the eval log.

## Done when

- A take turns `completed` in the database before the next poll would have caught it.
