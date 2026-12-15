# Step 6: Cost check and safety

**Goal:** the app shows the cost before spending, can't double-charge, and explains every error in plain words.

## Do

1. **Cost preview.** When the form changes (debounced 500 ms), call `estimate` through a server action and show "≈ $0.13" next to Generate. If the estimate isn't available, show "Cost unknown". Save the estimate on the row as `estimatedUsd`.
2. **Confirm before spend.** Clicking Generate opens a small dialog: "Generate with MiniMax H3 Lite · 5 s · 480p · ≈ $0.13?" with Cancel / Generate. Disable the button while submitting.
3. **Daily limit.** Before submitting, add up today's `estimatedUsd` (local day). If the new take would go over `TAKES_DAILY_LIMIT_USD`, refuse with "Daily limit reached ($2.00). Change TAKES_DAILY_LIMIT_USD to raise it."
4. **No double charges.**
   - One `idempotencyKey` per click.
   - On a network error or 5xx, resend once with the **same** key.
   - Never send a new key automatically.
5. **Friendly errors.** Map them to messages on the take and in a toast:

   | Error | Message |
   |---|---|
   | 401 | "Wrong API key. Check HF_CREDENTIALS." |
   | 402 / 403 (balance) | "Not enough balance. Top up in the Higgsfield console." |
   | 422 | Show Higgsfield's field message (which field was rejected). |
   | 429 | "Higgsfield is busy. Try again in N seconds." (from `Retry-After`) |
   | `nsfw` | "Blocked by moderation. Not charged. Try rewording the prompt." |
   | `failed` | Show the error and add "Not charged." |

6. **Cancel.** While a take is `queued`, show a Cancel button that calls `cancel(requestId)`. If Higgsfield says it has already started (400), show "Already started, can't cancel".
7. Note in `notes/eval-log.md` which balance error Higgsfield actually returns (403, 402, or does the request just wait?), if Anil tests it.

## Done when

- The cost shows before generating, and the confirm dialog appears.
- Setting the limit to `0.01` and clicking Generate is refused without calling Higgsfield.
- Double-clicking Generate makes only one take.