"use server";

import { eq } from "drizzle-orm";
import { generations, getDb } from "@/db";
import { SIGN_IN_FIRST, isAdmin, signedInUserId } from "@/lib/auth";
import { HiggsfieldError, cancel, remove, submit, uploadFile } from "@/lib/higgsfield";
import type { FormValues } from "@/lib/json-schema";
import { spendLimit, switchedOff, visitorHash, visitorLimit } from "@/lib/limits";
import { MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "@/lib/media";
import type { PriceSource } from "@/lib/model-types";
import { prepareTake } from "@/lib/prepare-take";
import { isDone } from "@/lib/status";
import { toTakeJson, type TakeJson } from "@/lib/take-json";

export type CreateTakeResult = { take: TakeJson } | { error: string };

/** The cost preview next to Generate, and where the price came from. usd is null when the take can't be made; error says why. */
export async function estimateTake(modelSlug: string, values: FormValues): Promise<{ usd: number | null; source?: PriceSource; error?: string }> {
  if (!(await signedInUserId())) return { usd: null, error: SIGN_IN_FIRST };
  try {
    const prepared = await prepareTake(modelSlug, values);
    return "error" in prepared ? { usd: null, error: prepared.error } : { usd: prepared.usd, source: prepared.source };
  } catch (err) {
    return { usd: null, error: (err as Error).message };
  }
}

/**
 * Makes a take: a new video, or an edit when the input is one of our own videos.
 * Checks sign-in and every money guard, saves a row, submits to Higgsfield and returns at once.
 * The browser makes one idempotencyKey per Generate click; a second call with the same key returns
 * the same take instead of a new one. Never retries with a new key.
 */
export async function createTake(modelSlug: string, values: FormValues, idempotencyKey: string): Promise<CreateTakeResult> {
  // 0. Signed in? First, before any price check, database call or Higgsfield call.
  const userId = await signedInUserId();
  if (!userId) return { error: SIGN_IN_FIRST };

  if (!/^[0-9a-f-]{36}$/i.test(idempotencyKey)) return { error: "Missing idempotency key" };

  // 1. Off switch.
  const off = switchedOff();
  if (off) return { error: off };

  // Same click arriving twice (double-click, resend): return the take we already made.
  const db = getDb();
  const existing = await findByKey(idempotencyKey);
  if (existing) return { take: toTakeJson(existing) };

  // 2. Public caps, the model's schema, and a known price.
  const prepared = await prepareTake(modelSlug, values);
  if ("error" in prepared) return prepared;
  const { model, input, parent, usd } = prepared;

  // 3. This visitor's daily limit, then the spending cap for the whole site.
  const ipHash = await visitorHash();
  const refused = (await visitorLimit(ipHash)) ?? (await spendLimit(usd));
  if (refused) return { error: refused };

  // 4. Save the row first, so the take exists even if submit fails. The key is unique in the table.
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
        estimatedUsd: String(usd),
        parentId: parent?.id,
        userId,
        ipHash,
      })
      .returning();
  } catch (err) {
    const again = await findByKey(idempotencyKey); // a parallel call with the same key won the insert
    if (again) return { take: toTakeJson(again) };
    throw err;
  }

  // 5. Check both limits again with this row counted. Without this, several submits sent at the
  //    same moment could all pass step 3 before any of them was saved.
  const tooLate = (await visitorLimit(ipHash, 0)) ?? (await spendLimit(0));
  if (tooLate) {
    await db.delete(generations).where(eq(generations.id, row.id));
    return { error: tooLate };
  }

  // 6. Submit and save what Higgsfield returned.
  try {
    const sub = await submit(model.path, input, { idempotencyKey });
    const [updated] = await db
      .update(generations)
      .set({ requestId: sub.requestId, statusUrl: sub.statusUrl, status: sub.status, submittedAt: new Date() })
      .where(eq(generations.id, row.id))
      .returning();
    return { take: toTakeJson(updated) };
  } catch (err) {
    // 7. Submit failed: mark the take as error. No automatic retry with a new key.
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

/**
 * Cancels a queued take. Only its owner or an admin can; takes without a userId are admin-only.
 * Higgsfield refuses (400) once it has started.
 */
export async function cancelTake(id: string): Promise<{ ok: true } | { error: string }> {
  const [row] = await getDb().select().from(generations).where(eq(generations.id, id));
  const userId = await signedInUserId();
  const isOwner = userId !== null && row?.userId === userId; // null never matches null
  if (!isOwner && !(await isAdmin(userId))) return { error: "Not your take" };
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
 * Only works under `npm run dev`, so visitors of a deployed app can't delete anything.
 */
export async function deleteTake(id: string): Promise<{ ok: true } | { error: string }> {
  if (process.env.NODE_ENV !== "development") return { error: "Deleting only works when the app runs locally." };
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
  if (!(await signedInUserId())) return { error: SIGN_IN_FIRST };
  const refused = switchedOff() ?? (await visitorLimit(await visitorHash()));
  if (refused) return { error: refused };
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
