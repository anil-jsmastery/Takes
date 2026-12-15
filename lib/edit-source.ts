import { formatExpiry } from "./format";
import type { TakeJson } from "./take-json";

/** True when a take has a video that still exists, so it can be played and edited. */
export function hasVideo(take: TakeJson | null): take is TakeJson & { resultUrl: string } {
  return take?.status === "completed" && !!take.resultUrl && formatExpiry(take.expiresAt) !== "Expired";
}

/** How long a take's video is. An edit has no duration of its own, so it uses its original's. */
export function secondsIn(take: TakeJson, versions: TakeJson[]): number | null {
  let current: TakeJson | undefined = take;
  for (let i = 0; i <= versions.length && current; i++) {
    const seconds = Number(current.input.duration);
    if (seconds > 0) return seconds;
    const parentId: string | null = current.parentId;
    current = versions.find((v) => v.id === parentId);
  }
  return null;
}

/** The first words of a prompt: "A paper boat sailing down a…" */
export function firstWords(text: string | null, count = 6) {
  const words = (text ?? "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "video without a prompt";
  return words.slice(0, count).join(" ") + (words.length > count ? "…" : "");
}
