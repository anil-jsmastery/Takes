// Aspect ratios such as "16:9". Safe to import in the browser and on the server.
import type { CSSProperties } from "react";
import type { JsonSchema } from "./json-schema";
import type { ModelInfo } from "./model-types";

/** "16:9" → 1.78. Null for "auto", "adaptive" and anything else without a fixed shape. */
export function ratioNumber(ratio: unknown): number | null {
  const match = /^(\d+):(\d+)$/.exec(String(ratio ?? ""));
  return match && Number(match[2]) > 0 ? Number(match[1]) / Number(match[2]) : null;
}

/** Values that let the model follow the input image's shape. "auto" is used when a model has both. */
const FOLLOW_INPUT = ["auto", "adaptive"];

/** True for a field whose choices are all ratios. The chips are drawn in those shapes. */
export function isRatioField(prop: JsonSchema) {
  return !!prop.enum?.length && prop.enum.every((v) => ratioNumber(v) !== null || FOLLOW_INPUT.includes(String(v)));
}

/** The ratios a model accepts, e.g. ["16:9", "9:16", "auto"]. Empty when it has no such setting. */
export function ratiosOf(model: ModelInfo): string[] {
  const prop = model.schema.properties?.aspect_ratio;
  return prop?.enum?.map(String) ?? [];
}

/** "auto" or "adaptive" when the model has it. */
export const followInputRatio = (model: ModelInfo) => FOLLOW_INPUT.find((v) => ratiosOf(model).includes(v));

/** A box in this shape: as wide as its parent, but never higher than 70% of the screen. */
export function fitStyle(ratio: number): CSSProperties {
  return { aspectRatio: ratio, width: `min(100%, ${(70 * ratio).toFixed(2)}svh)` };
}
