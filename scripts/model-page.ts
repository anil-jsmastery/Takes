// Turns one Higgsfield docs page into a model file. Used by sync-models.ts.
import type { FormValues, JsonSchema } from "../lib/json-schema";
import { parsePricing } from "../lib/price-text";
import { inputVideoFor } from "./input-limits";

const KIND = /^([a-z-]+-to-video|video-[a-z]+|motion-[a-z]+|object-swap|restyle|first-last-frame|image-reference|finalize-draft)$/;

/** The last part of the path that names a kind: ".../image-to-video/fast" → "image-to-video". */
export function kindOf(path: string, schema: JsonSchema) {
  const kind = path.split("/").findLast((part) => KIND.test(part));
  if (kind) return kind;
  // Cinema Studio 4.0 has no kind in its path. It makes videos from text, with optional references.
  return Object.keys(schema.properties ?? {}).some((name) => /_urls$/.test(name)) ? "reference-to-video" : "text-to-video";
}

/** The page's "Input JSON Schema" block, exactly as written. The docs site puts it in a quote ("> "). */
export function schemaIn(page: string): JsonSchema | null {
  const text = page.replace(/^> ?/gm, "");
  const block = text.match(/(?:Input JSON Schema|Complete JSON schema)\s*```json[^\n]*\n([\s\S]*?)\n```/)?.[1];
  return block ? (JSON.parse(block) as JsonSchema) : null;
}

const pricingIn = (page: string) => page.match(/^## Pricing\n+([\s\S]*?)\n+## /m)?.[1] ?? "";

const TIERS: Record<string, string> = { pro: "Pro", std: "Standard", standard: "Standard", fast: "Fast", "4k": "4K" };

/** The page's title, plus the tier from the path when the title leaves it out ("Kling 2.6" for both pro and std). */
function labelIn(page: string, path: string) {
  const title = page.match(/^# (.+)$/m)?.[1].replace(/ — .*$/, "").trim() ?? path;
  const tier = path.split("/").map((part) => TIERS[part]).find(Boolean);
  return tier && !title.toLowerCase().includes(tier.toLowerCase()) ? `${title} ${tier}` : title;
}

/** "480p" → 480, "2K" → 2000 */
const size = (value: unknown) => parseInt(String(value)) * (/k$/i.test(String(value)) ? 1000 : 1);

/** Shortest duration, lowest resolution or mode, audio off. */
export function cheapFor(schema: JsonSchema): FormValues {
  const { duration, resolution, mode, generate_audio, sound } = schema.properties ?? {};
  const cheap: FormValues = {};
  if (duration && duration.const === undefined) {
    const shortest = duration.enum ? Math.min(...duration.enum.map(Number)) : duration.minimum;
    if (shortest !== undefined) cheap.duration = shortest;
  }
  if (resolution?.enum) cheap.resolution = [...resolution.enum].sort((a, b) => size(a) - size(b))[0];
  if (mode?.enum?.includes("std")) cheap.mode = "std";
  if (generate_audio && generate_audio.const === undefined) cheap.generate_audio = false;
  if (sound?.enum?.includes("off")) cheap.sound = "off";
  return cheap;
}

/** Why the model can't be used, or undefined. `note` is the model's row in api-models.md. */
function accessIn(page: string | null, schema: JsonSchema | null, note: string) {
  if (!page) return "Higgsfield has no docs page for this model.";
  if (/contact sales/i.test(page + note)) return "Contact sales to use this model.";
  return schema ? undefined : "The docs page has no input schema.";
}

/** The contents of models/<slug>.json. `choices` is added by the caller. */
export function buildModel(path: string, docs: string, page: string | null, note: string) {
  const schema = page ? schemaIn(page) : null;
  const pricing = page && schema ? parsePricing(pricingIn(page), schema) : null;
  const access = accessIn(page, schema, note);
  const kind = kindOf(path, schema ?? {});
  const inputVideo = inputVideoFor(path, kind, page);
  return {
    path,
    label: page ? labelIn(page, path) : path,
    kind,
    docs,
    schema: schema ?? { type: "object", properties: {} },
    cheap: schema ? cheapFor(schema) : {},
    ...(pricing && { pricing }),
    ...(inputVideo && { inputVideo }),
    ...(access && { access }),
  };
}
