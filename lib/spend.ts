import "server-only";
import { and, count, eq, gte, notInArray, sum } from "drizzle-orm";
import { generations, getDb } from "@/db";

// Refunded or never-charged statuses don't count towards today's spend.
const NOT_CHARGED = ["failed", "nsfw", "canceled", "error"];

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0); // midnight in the server's time zone
  return d;
}

/** Sum of estimatedUsd for takes created today. */
export async function todaySpendUsd(): Promise<number> {
  const [row] = await getDb()
    .select({ usd: sum(generations.estimatedUsd) })
    .from(generations)
    .where(and(gte(generations.createdAt, startOfToday()), notInArray(generations.status, NOT_CHARGED)));
  return Number(row?.usd ?? 0);
}

/** How many takes this visitor made today. Takes that failed on our or Higgsfield's side don't count. */
export async function todayTakesFrom(ipHash: string): Promise<number> {
  const [row] = await getDb()
    .select({ takes: count() })
    .from(generations)
    .where(and(eq(generations.ipHash, ipHash), gte(generations.createdAt, startOfToday()), notInArray(generations.status, ["failed", "error"])));
  return row?.takes ?? 0;
}
