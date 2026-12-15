"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { generations, getDb } from "@/db";
import { HiggsfieldError, estimate, submit } from "@/lib/higgsfield";
import { validate, type FormValues } from "@/lib/json-schema";
import { findModel } from "@/lib/models";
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
