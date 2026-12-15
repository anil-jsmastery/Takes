import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { todaySpendUsd, todayTakesFrom } from "./spend";

// The money guards. Every submit goes through these on the server, whichever page it came from.

function numberFromEnv(name: string): number | null {
  const text = process.env[name]?.trim();
  const n = Number(text);
  return text && Number.isFinite(n) && n >= 0 ? n : null;
}

/** Longest video a visitor can make, in seconds. */
export const publicMaxSeconds = () => numberFromEnv("TAKES_PUBLIC_MAX_SECONDS") ?? 5;

/** SHA-256 of the visitor's IP. The raw IP is never saved or logged. */
export async function visitorHash(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");
  const ip = forwarded?.split(",")[0].trim() || "unknown"; // no header: everyone shares one allowance
  return createHash("sha256").update(ip).digest("hex");
}

/** The off switch. Only the exact value "true" turns generating on. */
export function switchedOff(): string | null {
  return process.env.TAKES_GENERATION_ENABLED?.trim() === "true" ? null : "Generating is switched off right now. You can still watch videos on Explore.";
}

/** Returns a message when this visitor has no takes left today. `more` is how many takes they want to add. */
export async function visitorLimit(ipHash: string, more = 1): Promise<string | null> {
  const limit = numberFromEnv("TAKES_IP_DAILY_LIMIT") ?? 3;
  if ((await todayTakesFrom(ipHash)) + more <= limit) return null;
  return `You've reached your limit of ${limit} video${limit === 1 ? "" : "s"} per day. Try again tomorrow.`;
}

/** Returns a message when today's spending cap for the whole site would be passed. */
export async function spendLimit(usd: number): Promise<string | null> {
  const limit = numberFromEnv("TAKES_DAILY_LIMIT_USD");
  if (limit === null) return "Generating is off because no daily spending limit is set (TAKES_DAILY_LIMIT_USD).";
  // Compare in hundredths of a cent, so 0.1 + 0.2 style rounding can't trip the limit.
  const total = Math.round(((await todaySpendUsd()) + usd) * 10_000);
  if (total <= Math.round(limit * 10_000)) return null;
  return `Not enough left of today's spending limit ($${limit.toFixed(2)}, shared by everyone). Try again tomorrow.`;
}
