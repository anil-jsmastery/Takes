// Step 3 smoke test: one cheap MiniMax H3 Lite text-to-video, saved as a take.
// Run with: npm run hf:smoke   (costs real money: about $0.10)
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { getDb, generations } from "../db";
import { estimate, getStatus, isFinal, submit } from "../lib/higgsfield-core";

const MODEL = "minimax/h3-lite/text-to-video";
const MAX_USD = 0.2; // refuse to spend more than this on a smoke test
// Cheapest valid settings from docs/higgsfield/minimax-h3-lite-t2v.md: shortest duration, lowest resolution, no audio option.
const input = {
  prompt: "a cozy developer desk at night, neon monitor glow, slow camera push-in",
  duration: 4,
  resolution: "480P",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const creds = process.env.HF_CREDENTIALS ?? "";
  console.log(`Credential format: ${creds.includes(":") ? "id:secret" : "single value (no colon)"}`);

  const quoted = await estimate(MODEL, input);
  const usd = quoted && "usd" in quoted ? quoted.usd : null;
  console.log(`Estimate: ${usd === null ? "unknown" : `$${usd}`}`);
  if (usd === null || usd > MAX_USD) {
    console.error(`Stopping: estimate is ${usd === null ? "unknown" : `$${usd}`}, limit is $${MAX_USD}.`);
    process.exit(1);
  }

  const db = getDb();
  const idempotencyKey = randomUUID();
  const [row] = await db
    .insert(generations)
    .values({ source: "api", kind: "text-to-video", model: MODEL, prompt: input.prompt, input, idempotencyKey, estimatedUsd: String(usd) })
    .returning();
  console.log(`Take ${row.id} saved as submitting`);

  const t0 = Date.now();
  const secs = () => ((Date.now() - t0) / 1000).toFixed(1);
  let sub;
  try {
    sub = await submit(MODEL, input, { idempotencyKey });
  } catch (err) {
    await db.update(generations).set({ status: "error", error: String((err as Error).message) }).where(eq(generations.id, row.id));
    throw err;
  }
  console.log(`[${secs()}s] submitted: ${sub.status} (request ${sub.requestId})`);
  await db
    .update(generations)
    .set({ requestId: sub.requestId, statusUrl: sub.statusUrl, status: sub.status, submittedAt: new Date() })
    .where(eq(generations.id, row.id));

  // Poll: 2 s, then x1.5 each time, at most 10 s between polls (polling docs).
  let delay = 2000;
  let last: string = sub.status;
  let result;
  for (;;) {
    await sleep(delay);
    delay = Math.min(delay * 1.5, 10000);
    try {
      result = await getStatus(sub.requestId, sub.statusUrl);
    } catch (err) {
      console.log(`[${secs()}s] status check failed, will retry: ${(err as Error).message}`);
      continue;
    }
    if (result.status !== last) {
      console.log(`[${secs()}s] ${result.status}`);
      last = result.status;
    }
    if (isFinal(result.status)) break;
  }

  const now = new Date();
  await db
    .update(generations)
    .set({
      status: result.status,
      resultUrl: result.resultUrl,
      error: result.error,
      expiresAt: result.expiresAt ? new Date(result.expiresAt) : null,
      completedAt: now,
      checkedAt: now,
    })
    .where(eq(generations.id, row.id));
  writeFileSync("notes/hf-smoke.json", JSON.stringify(result.raw, null, 2) + "\n");

  console.log(`Final: ${result.status} after ${secs()}s`);
  if (result.resultUrl) console.log(`Video: ${result.resultUrl}`);
  if (result.expiresAt) console.log(`Expires: ${result.expiresAt}`);
  if (result.error) console.log(`Error: ${result.error}`);
}

main().catch((err) => {
  console.error("Smoke test failed:", err instanceof Error ? `${err.name}: ${err.message}` : err);
  process.exit(1);
});
