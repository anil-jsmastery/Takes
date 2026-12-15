// The size of the video a model makes. Safe to import in the browser and on the server.
import type { FormValues } from "./json-schema";
import type { ModelInfo } from "./model-types";

// Kling calls its sizes std, pro and 4k. Its price lists say which size each one is.
const MODES: Record<string, { size: string; hint: string }> = {
  std: { size: "720p", hint: "std = standard quality" },
  pro: { size: "1080p", hint: "pro = higher quality" },
  "4k": { size: "4K", hint: "4k = sharpest" },
};

/** "480P" → "480p", "4k" → "4K", "std" → "720p" */
const nameOf = (value: unknown) => MODES[String(value)]?.size ?? String(value).toLowerCase().replace(/k$/, "K");

const LINES: Record<string, number> = { "2K": 1440, "4K": 2160 };
/** "720p" → 720 */
const linesOf = (name: string) => LINES[name] ?? parseInt(name);

/** The field that sets the output size, when there is something to choose. */
export function sizeField(model: ModelInfo): string | undefined {
  const { resolution, mode } = model.schema.properties ?? {};
  if (resolution?.enum) return "resolution";
  return mode?.enum?.includes("std") ? "mode" : undefined;
}

export type SizeOption = { value: unknown; name: string; lines: number; hint?: string };

/** The sizes to choose from, smallest and cheapest first. Empty when the model has no such setting. */
export function sizeOptions(model: ModelInfo): SizeOption[] {
  const field = sizeField(model);
  const values = field ? (model.schema.properties![field].enum ?? []) : [];
  return values
    .map((value) => ({ value, name: nameOf(value), lines: linesOf(nameOf(value)), hint: field === "mode" ? MODES[String(value)]?.hint : undefined }))
    .sort((a, b) => a.lines - b.lines);
}

/** The only size a model makes: its one option, or the one size in its price list ("1080p" for Kling motion control). */
export function onlySize(model: ModelInfo): string | null {
  const options = sizeOptions(model);
  if (options.length) return options.length === 1 ? options[0].name : null;
  const sizes = Object.keys(model.pricing?.usdPerSecond ?? {});
  return sizes.length === 1 ? nameOf(sizes[0]) : null;
}

/** The chosen size in plain words, for the confirm dialog. */
export function chosenSize(model: ModelInfo, values: FormValues): string | null {
  const field = sizeField(model);
  return field && values[field] !== undefined ? nameOf(values[field]) : null;
}
