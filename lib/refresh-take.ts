import "server-only";
import { eq } from "drizzle-orm";
import { generations, getDb, type Take } from "@/db";
import { getStatus, isFinal } from "@/lib/higgsfield";
import { isDone } from "@/lib/status";
import { readVideoFacts } from "@/lib/video-file";

const MIN_CHECK_GAP_MS = 2000; // ask Higgsfield at most once every 2 s per take

/** Loads a take and, if it is still running, asks Higgsfield for its status and saves it. */
export async function refreshTake(id: string): Promise<Take | null> {
  const db = getDb();
  const [row] = await db.select().from(generations).where(eq(generations.id, id));
  if (!row) return null;

  // Final, never submitted (no request ID), or checked a moment ago: return as it is.
  if (isDone(row.status) || !row.requestId) return row;
  if (row.checkedAt && Date.now() - row.checkedAt.getTime() < MIN_CHECK_GAP_MS) return row;

  const now = new Date();
  try {
    const s = await getStatus(row.requestId, row.statusUrl);
    // The real size decides which edit models can use this video.
    const facts = s.status === "completed" && s.resultUrl ? await readVideoFacts(s.resultUrl) : null;
    const [updated] = await db
      .update(generations)
      .set({
        ...facts,
        status: s.status,
        resultUrl: s.resultUrl ?? row.resultUrl,
        expiresAt: s.expiresAt ? new Date(s.expiresAt) : row.expiresAt,
        error: errorFor(s.status, s.error),
        checkedAt: now,
        completedAt: isFinal(s.status) ? (row.completedAt ?? now) : null,
      })
      .where(eq(generations.id, id))
      .returning();
    return updated;
  } catch {
    // A failed status check is not a failed take: keep the row, try again on the next poll.
    const [updated] = await db.update(generations).set({ checkedAt: now }).where(eq(generations.id, id)).returning();
    return updated;
  }
}

/** Our message for a final status. Failed and nsfw jobs are refunded by Higgsfield. */
function errorFor(status: string, error: string | null) {
  if (status === "nsfw") return "Blocked by moderation. Not charged. Try rewording the prompt.";
  if (status === "failed") return `${(error ?? "Generation failed").replace(/\.$/, "")}. Not charged.`;
  return error;
}
