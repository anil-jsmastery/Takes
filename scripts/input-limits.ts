// What an edit model accepts as its input video. Used by sync-models.ts.
import { isEditKind } from "../lib/kinds";
import type { InputVideo } from "../lib/model-types";

/** What real requests showed, for limits the docs don't give. Add a line when a model refuses or accepts a new size. */
const SEEN: Record<string, Pick<InputVideo, "refused" | "accepted">> = {
  // 16 Dec 2026: "The video dimensions or aspect ratio are not supported by this model."
  "kling-video/o3/video-edit": { refused: { width: 864, height: 480 } },
  // 16 Dec 2026: an edit that finished
  "alibaba/happy-wan/video-edit": { accepted: { width: 640, height: 480 } },
};

const MIB = 1024 * 1024;

/** The limits written on the page. Every pattern below was seen on a real page; a limit nobody states is left out. */
function limitsIn(page: string): InputVideo {
  const number = (...patterns: RegExp[]) => {
    const found = patterns.map((p) => page.match(p)?.[1]).find(Boolean);
    return found ? Number(found.replaceAll(",", "")) : undefined;
  };
  const mib = number(/source video; at least \d+ seconds; at most (\d+) MiB/);
  const gib = number(/Each supplied video URL is subject to a (\d+) GiB download limit/);
  return {
    minSeconds: number(/source video must be at least (\d+) seconds/, /Source video, (\d+)–\d+ seconds/, /Combined input video duration must be (\d+) to \d+ seconds/),
    maxSeconds: number(/The video to (?:edit|continue)\. Maximum duration: (\d+) seconds/),
    usesFirstSeconds: number(
      /Uses the first (\d+) seconds of the source video/,
      /Videos longer than (\d+) seconds are trimmed/,
      /Longer videos are trimmed to (\d+) seconds/,
      /Input videos longer than (\d+) seconds are trimmed/,
      /explicit clips longer than (\d+) seconds are trimmed/,
    ),
    minPixels: number(/source video must contain at least ([\d,]+) pixels per frame/),
    maxBytes: mib ? mib * MIB : gib ? gib * 1024 * MIB : undefined,
  };
}

/** Undefined for models that don't edit a video. An empty object means that nothing is known. */
export function inputVideoFor(path: string, kind: string, page: string | null): InputVideo | undefined {
  if (!isEditKind(kind) || !page) return undefined;
  return { ...limitsIn(page), ...SEEN[path] };
}
