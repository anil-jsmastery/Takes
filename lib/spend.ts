import "server-only";
import { and, gte, notInArray, sum } from "drizzle-orm";
import { generations, getDb } from "@/db";

// Refunded or never-charged statuses don't count towards today's spend.
const NOT_CHARGED = ["failed", "nsfw", "canceled", "error"];

/** The daily limit from TAKES_DAILY_LIMIT_USD, or null when it isn't set to a number. */
export function dailyLimitUsd(): number | null {
  const limit = Number(process.env.TAKES_DAILY_LIMIT_USD);
  return process.env.TAKES_DAILY_LIMIT_USD && Number.isFinite(limit) ? limit : null;
}

/** Sum of estimatedUsd for takes created today (local day on this machine). */
export async function todaySpendUsd(): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const [row] = await getDb()
    .select({ usd: sum(generations.estimatedUsd) })
    .from(generations)
    .where(and(gte(generations.createdAt, startOfDay), notInArray(generations.status, NOT_CHARGED)));
  return Number(row?.usd ?? 0);
}

export function limitMessage(limit: number) {
  return `Daily limit reached ($${limit.toFixed(2)}). Change TAKES_DAILY_LIMIT_USD to raise it.`;
}
