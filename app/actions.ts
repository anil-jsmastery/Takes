"use server";

import { eq } from "drizzle-orm";
import { generations, getDb } from "@/db";
import { HiggsfieldError, cancel, estimate, remove, submit, uploadFile } from "@/lib/higgsfield";
import { validate, type FormValues } from "@/lib/json-schema";
import { MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "@/lib/media";
import { findModel } from "@/lib/models";
import { dailyLimitUsd, limitMessage, todaySpendUsd } from "@/lib/spend";
import { isDone } from "@/lib/status";
import { toTakeJson, type TakeJson } from "@/lib/take-json";

export type CreateTakeResult = { take: TakeJson } | { error: string };

function withoutEmpty(values: FormValues) {
  return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined && v !== null && v !== ""));
}

/** The cost preview next to Generate. Returns null when Higgsfield can't estimate it. */
export async function estimateTake(modelSlug: string, values: FormValues): Promise<{ usd: number | null; error?: string }> {
  const model = findModel(modelSlug);
  if (!model) return { usd: null, error: "Unknown model" };
  const input = withoutEmpty(values);
  if (validate(model.schema, input).length) return { usd: null }; // not complete yet
  try {
    return { usd: await estimate(model.path, input) };
  } catch (err) {
    return { usd: null, error: (err as Error).message };
  }
}

/**
 * Validates the input, checks the daily limit, saves a row, submits to Higgsfield and returns at once.
 * The browser makes one idempotencyKey per Generate click; a second call with the same key returns
 * the same take instead of a new one. Never retries with a new key.
 */
export async function createTake(modelSlug: string, values: FormValues, idempotencyKey: string): Promise<CreateTakeResult> {
  const model = findModel(modelSlug);
  if (!model) return { error: `Unknown model: ${modelSlug}` };
  if (!/^[0-9a-f-]{36}$/i.test(idempotencyKey)) return { error: "Missing idempotency key" };

  const db = getDb();
  // Same click arriving twice (double-click, resend): return the take we already made.
  const existing = await findByKey(idempotencyKey);
  if (existing) return { take: toTakeJson(existing) };

  // 1. Check the input against the model's schema. Unknown fields are refused here, not sent.
  const input = withoutEmpty(values);
  const problems = validate(model.schema, input);
  if (problems.length) return { error: problems.join(". ") };

  // 2. Daily limit. Checked before anything is sent to Higgsfield, then again with this take's estimate.
  const limit = dailyLimitUsd();
  if (limit === null) return { error: "TAKES_DAILY_LIMIT_USD is not set in .env.local, so Generate is off." };
  const spent = await todaySpendUsd();
  if (spent >= limit) return { error: limitMessage(limit) };
  const usd = await estimate(model.path, input).catch(() => null);
  if (usd !== null && spent + usd > limit) return { error: limitMessage(limit) };

  // 3. Save the row first, so the take exists even if submit fails. The key is unique in the table.
  let row;
  try {
    [row] = await db
      .insert(generations)
      .values({
        source: "api",
        kind: model.kind,
        model: model.path,
        prompt: typeof input.prompt === "string" ? input.prompt : null,
        input,
        inputImageUrl: firstImageUrl(model.schema.properties ?? {}, input),
        idempotencyKey,
        estimatedUsd: usd === null ? null : String(usd),
      })
      .returning();
  } catch (err) {
    const again = await findByKey(idempotencyKey); // a parallel call with the same key won the insert
    if (again) return { take: toTakeJson(again) };
    throw err;
  }

  // 4. Submit and save what Higgsfield returned.
  try {
    const sub = await submit(model.path, input, { idempotencyKey });
    const [updated] = await db
      .update(generations)
      .set({ requestId: sub.requestId, statusUrl: sub.statusUrl, status: sub.status, submittedAt: new Date() })
      .where(eq(generations.id, row.id))
      .returning();
    return { take: toTakeJson(updated) };
  } catch (err) {
    // 5. Submit failed: mark the take as error. No automatic retry with a new key.
    const message = err instanceof HiggsfieldError ? err.message : `Submit failed: ${(err as Error).message}`;
    await db.update(generations).set({ status: "error", error: message }).where(eq(generations.id, row.id));
    return { error: message };
  }
}

async function findByKey(idempotencyKey: string) {
  const [row] = await getDb().select().from(generations).where(eq(generations.idempotencyKey, idempotencyKey));
  return row;
}

/** The first image input, for the inputImageUrl column. Media fields end in _url / _urls. */
function firstImageUrl(properties: Record<string, unknown>, input: FormValues): string | null {
  for (const key of Object.keys(properties)) {
    if (!/_urls?$/.test(key) || /video|audio/.test(key)) continue;
    const v = input[key];
    const url = Array.isArray(v) ? v[0] : v;
    if (typeof url === "string") return url;
  }
  return null;
}

/** Cancels a queued take. Higgsfield refuses (400) once it has started. */
export async function cancelTake(id: string): Promise<{ ok: true } | { error: string }> {
  const [row] = await getDb().select().from(generations).where(eq(generations.id, id));
  if (!row?.requestId) return { error: "This take has no Higgsfield request to cancel." };
  try {
    await cancel(row.requestId);
    return { ok: true };
  } catch (err) {
    if (err instanceof HiggsfieldError && err.status === 400) return { error: "Already started, can't cancel." };
    return { error: (err as Error).message };
  }
}

/**
 * Deletes a take. For a finished API take we also delete Higgsfield's copy first.
 * MCP and CLI takes are only removed from our database.
 */
export async function deleteTake(id: string): Promise<{ ok: true } | { error: string }> {
  const db = getDb();
  const [row] = await db.select().from(generations).where(eq(generations.id, id));
  if (!row) return { ok: true };

  if (row.source === "api" && row.requestId) {
    if (!isDone(row.status)) return { error: "Still running. Delete it when it has finished." };
    try {
      await remove(row.requestId);
    } catch (err) {
      if (err instanceof HiggsfieldError && err.status === 409) return { error: "Higgsfield says it is still running. Try again when it has finished." };
      // 404 means Higgsfield's copy is already gone (deleted or expired): fine, delete our row.
      if (!(err instanceof HiggsfieldError && err.status === 404)) return { error: (err as Error).message };
    }
  }
  await db.delete(generations).where(eq(generations.id, id));
  return { ok: true };
}

/** Uploads one media file to Higgsfield and returns its public URL. Runs only after the cost check. */
export async function uploadMedia(form: FormData): Promise<{ url: string } | { error: string }> {
  const file = form.get("file");
  if (!(file instanceof File)) return { error: "No file received." };
  if (file.size > MAX_UPLOAD_BYTES) return { error: `${file.name} is over 50 MB.` };
  const allowed = Object.values(UPLOAD_TYPES).flat();
  if (!allowed.includes(file.type)) return { error: `${file.name}: ${file.type || "unknown type"} isn't accepted. Use JPEG, PNG, WebP, GIF, MP4 or WAV.` };
  try {
    return { url: await uploadFile(new Uint8Array(await file.arrayBuffer()), file.type) };
  } catch (err) {
    return { error: `Upload of ${file.name} failed: ${(err as Error).message}` };
  }
}
