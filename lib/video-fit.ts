// Does a video fit an edit model? Safe to import in the browser and on the server.
import type { ModelInfo } from "./model-types";

/** A take's real size and length, read from its file. Null when they couldn't be read. */
export type VideoSize = { videoWidth: number | null; videoHeight: number | null; videoSeconds: number | null; videoBytes: number | null };

/** "no": the model would refuse it. "maybe": nobody says which sizes it takes. `text` is the reason or the note. */
export type Fit = { state: "yes" | "maybe" | "no"; text: string | null };

type Frame = { width: number; height: number };

// Names by the number of pixels, so 960×960 is "720p" too, like the models do it. `upTo` lies between two common sizes.
const SIZES = [
  { name: "360p", lines: 360, upTo: 300_000 },
  { name: "480p", lines: 480, upTo: 460_000 },
  { name: "540p", lines: 540, upTo: 690_000 },
  { name: "720p", lines: 720, upTo: 1_400_000 },
  { name: "1080p", lines: 1080, upTo: 2_800_000 },
  { name: "2K", lines: 1440, upTo: 5_500_000 },
  { name: "4K", lines: 2160, upTo: Infinity },
];

const sizeClass = (f: Frame) => SIZES.find((s) => f.width * f.height <= s.upTo)!;

export const frameOf = (v: VideoSize): Frame | null => (v.videoWidth && v.videoHeight ? { width: v.videoWidth, height: v.videoHeight } : null);

/** 864×480 → { name: "480p", lines: 480 }. Null when the size isn't known. */
export function sizeOf(video: VideoSize) {
  const frame = frameOf(video);
  return frame && sizeClass(frame);
}

/** "864×480" */
export const frameText = (f: Frame) => `${f.width}×${f.height}`;

/** The next size that is good for an edit: never below 720p. */
export const nextSize = (lines: number) => SIZES.find((s) => s.lines > lines && s.lines >= 720)?.name;

/** True when neither the long nor the short side is smaller. */
function atLeast(a: Frame, b: Frame) {
  return Math.max(a.width, a.height) >= Math.max(b.width, b.height) && Math.min(a.width, a.height) >= Math.min(b.width, b.height);
}

const ROUNDING = 0.05; // a "4 s" file can be a frame short

export function videoFit(model: ModelInfo, video: VideoSize): Fit {
  const limits = model.inputVideo ?? {};
  const no = (text: string): Fit => ({ state: "no", text });
  const frame = frameOf(video);
  const { videoSeconds: seconds, videoBytes: bytes } = video;

  if (seconds !== null && limits.minSeconds && seconds < limits.minSeconds - ROUNDING) return no(`Needs a video of at least ${limits.minSeconds} s`);
  if (seconds !== null && limits.maxSeconds && seconds > limits.maxSeconds + ROUNDING) return no(`Takes videos up to ${limits.maxSeconds} s`);
  if (bytes !== null && limits.maxBytes && bytes > limits.maxBytes) return no(`Takes files up to ${Math.floor(limits.maxBytes / 1024 / 1024)} MB`);
  if (frame && limits.minPixels && frame.width * frame.height < limits.minPixels) return no("Needs a larger video, such as 854×480");
  if (frame && limits.refused && sizeClass(frame).lines <= sizeClass(limits.refused).lines) {
    const next = nextSize(sizeClass(limits.refused).lines);
    return no(`Refuses ${sizeClass(limits.refused).name} videos. Try ${next} or higher`);
  }

  const sizeIsFine = frame && (limits.minPixels || (limits.accepted && atLeast(frame, limits.accepted)));
  if (!sizeIsFine) return { state: "maybe", text: "May not accept this video size" };
  const cut = limits.usesFirstSeconds && seconds !== null && seconds > limits.usesFirstSeconds + ROUNDING;
  return { state: "yes", text: cut ? `Uses only the first ${limits.usesFirstSeconds} s` : null };
}
