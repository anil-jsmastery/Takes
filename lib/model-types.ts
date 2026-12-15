import { z } from "zod";
import type { JsonSchema } from "./json-schema";

// USD by resolution, e.g. { "480p": 0.05 }. Models with a `mode` instead use its values: { "std": 0.06 }.
const rates = z.record(z.string(), z.number().positive());

// What a video costs, read from the docs page or the estimate's text by lib/price-text.ts.
export const pricingSchema = z.object({
  usdPerSecond: rates, // per second of output video
  usdPerSecondWithAudio: rates.optional(), // instead of usdPerSecond when audio is on
  usdPerSecondWithVideo: rates.optional(), // instead of usdPerSecond when there is an input video
  inputSecondsBilled: z.boolean().optional(), // the input video's seconds cost the same rate too
  usdPerInputSecond: rates.optional(), // the input video's seconds cost this, when the rate is another one
  inputAtLeastOutput: z.boolean().optional(), // billed input seconds are never fewer than the output seconds
  sourceSeconds: z.enum(["rounded up", "rounded"]).optional(), // how the length of an edited video is billed
  maxSourceSeconds: z.number().positive().optional(), // a longer video is billed as this many seconds
  hdrExtra: rates.optional(), // added per output second when dynamic_range is "hdr"
  extraImages: z.object({ included: z.number(), usdEach: z.number().positive() }).optional(),
});
export type Pricing = z.infer<typeof pricingSchema>;

const frame = z.object({ width: z.number().int().positive(), height: z.number().int().positive() });

// What an edit model accepts as its input video. A missing limit means the docs don't state it. Written by scripts/input-limits.ts.
export const inputVideoSchema = z.object({
  minSeconds: z.number().optional(),
  maxSeconds: z.number().optional(),
  usesFirstSeconds: z.number().optional(), // a longer video is cut to this
  minPixels: z.number().optional(), // width × height
  maxBytes: z.number().optional(),
  refused: frame.optional(), // not in the docs: the model refused a video of this size
  accepted: frame.optional(), // not in the docs: the model edited a video of this size
});
export type InputVideo = z.infer<typeof inputVideoSchema>;

// The shape of one models/<slug>.json file. `npm run models:sync` writes these.
export const modelFileSchema = z.object({
  path: z.string().min(1), // Higgsfield model path, e.g. minimax/h3-lite/text-to-video
  label: z.string().min(1),
  kind: z.string().min(1), // from the path, e.g. text-to-video
  docs: z.string().min(1),
  schema: z.looseObject({ properties: z.record(z.string(), z.unknown()) }),
  cheap: z.record(z.string(), z.unknown()).default({}),
  pricing: pricingSchema.optional(), // left out when the docs page has no price we can read
  inputVideo: inputVideoSchema.optional(), // only on edit models
  access: z.string().optional(), // why the model can't be used, e.g. "Contact sales…"
  hidden: z.boolean().optional(), // not in the model menus; old takes still find its name
  choices: z.record(z.string(), z.array(z.object({ value: z.string(), label: z.string() }))).optional(), // named values of an ID field
  schemaFrom: z.literal("page-text").optional(),
});

/** Where a price came from: Higgsfield's dollar amount, the rates in its sentence, or the model file. */
export type PriceSource = "api" | "parsed" | "model file";
export type Price = { usd: number; source: PriceSource };

/** A model plus its lowest price. `blocked` says why it can't be picked: no access, or no known price. */
export type PricedModel = ModelInfo & { usdFrom: number | null; blocked: string | null };

export type ModelInfo = Omit<z.infer<typeof modelFileSchema>, "schema"> & { slug: string; schema: JsonSchema };
