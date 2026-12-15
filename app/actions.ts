"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { generations, getDb } from "@/db";
import { HiggsfieldError, estimate, remove, submit } from "@/lib/higgsfield";
import { validate, type FormValues } from "@/lib/json-schema";
import { findModel } from "@/lib/models";
import { isDone } from "@/lib/status";
import { toTakeJson, type TakeJson } from "@/lib/take-json";

export type CreateTakeResult = { take: TakeJson } | { error: string };

function withoutEmpty(values: FormValues) {
  return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined && v !== null && v !== ""));
}

/** Validates the input, saves a row, submits to Higgsfield and returns at once. Never retries with a new key. */
export async function createTake(modelSlug: string, values: FormValues): Promise<CreateTakeResult> {
  const model = findModel(modelSlug);
  if (!model) return { error: `Unknown model: ${modelSlug}` };

  // 1. Check the input against the model's schema. Unknown fields are refused here, not sent.
  const input = withoutEmpty(values);
  const problems = validate(model.schema, input);
  if (problems.length) return { error: problems.join(". ") };

  // 2. Save the row first, so the take exists even if submit fails.
  const db = getDb();
  const idempotencyKey = randomUUID();
  const usd = await estimate(model.path, input).catch(() => null);
  const [row] = await db
    .insert(generations)
    .values({
      source: "api",
      kind: model.kind,
      model: model.path,
      prompt: typeof input.prompt === "string" ? input.prompt : null,
      input,
      idempotencyKey,
      estimatedUsd: usd === null ? null : String(usd),
    })
    .returning();

  // 3. Submit and save what Higgsfield returned.
  try {
    const sub = await submit(model.path, input, { idempotencyKey });
    const [updated] = await db
      .update(generations)
      .set({ requestId: sub.requestId, statusUrl: sub.statusUrl, status: sub.status, submittedAt: new Date() })
      .where(eq(generations.id, row.id))
      .returning();
    return { take: toTakeJson(updated) };
  } catch (err) {
    // 4. Submit failed: mark the take as error. No automatic retry.
    const message = err instanceof HiggsfieldError ? err.message : `Submit failed: ${(err as Error).message}`;
    await db.update(generations).set({ status: "error", error: message }).where(eq(generations.id, row.id));
    return { error: message };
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
