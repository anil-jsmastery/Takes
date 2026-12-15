import { ratioNumber } from "./aspect";
import { formatExpiry } from "./format";
import type { TakeJson } from "./take-json";

/** True when a take has a video that still exists, so it can be played and edited. */
export function hasVideo(take: TakeJson | null): take is TakeJson & { resultUrl: string } {
  return take?.status === "completed" && !!take.resultUrl && formatExpiry(take.expiresAt) !== "Expired";
}

/** The first answer from a take, its source, that one's source, and so on. An edit often has no settings of its own. */
function fromTakeOrSource<T>(take: TakeJson, versions: TakeJson[], read: (take: TakeJson) => T | null): T | null {
  let current: TakeJson | undefined = take;
  for (let i = 0; i <= versions.length && current; i++) {
    const found = read(current);
    if (found !== null) return found;
    const parentId: string | null = current.parentId;
    current = versions.find((v) => v.id === parentId);
  }
  return null;
}

/** How long a take's video is, in whole seconds: the file's own length, or the one asked for. */
export const secondsIn = (take: TakeJson, versions: TakeJson[]) =>
  take.videoSeconds ? Math.round(take.videoSeconds) : fromTakeOrSource(take, versions, (t) => (Number(t.input.duration) > 0 ? Number(t.input.duration) : null));

/** The shape (width / height) that was asked for. Null for "auto" all the way up. */
export const ratioIn = (take: TakeJson, versions: TakeJson[]) => fromTakeOrSource(take, versions, (t) => ratioNumber(t.input.aspect_ratio));

/** The first words of a prompt: "A paper boat sailing down a…" */
export function firstWords(text: string | null, count = 6) {
  const words = (text ?? "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "video without a prompt";
  return words.slice(0, count).join(" ") + (words.length > count ? "…" : "");
}
