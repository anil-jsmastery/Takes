import { z } from "zod";
import type { JsonSchema } from "./json-schema";

// The shape of one models/<slug>.json file.
export const modelFileSchema = z.object({
  path: z.string().min(1), // Higgsfield model path, e.g. minimax/h3-lite/text-to-video
  label: z.string().min(1),
  kind: z.string().min(1), // last part of the path, e.g. text-to-video
  docs: z.string().min(1),
  schema: z.looseObject({ properties: z.record(z.string(), z.unknown()) }),
  cheap: z.record(z.string(), z.unknown()).default({}),
  // Only for models whose free estimate returns text instead of a dollar amount. Copied from the docs page.
  pricing: z
    .object({
      usdPerSecond: z.record(z.string(), z.number().positive()), // by resolution, e.g. { "480p": 0.05 }
      inputSecondsBilled: z.boolean().default(false), // true when the input video's seconds are charged too
    })
    .optional(),
  access: z.string().optional(), // e.g. "needs sales access"; shown as a note on the form
  schemaFrom: z.literal("page-text").optional(),
});

/** Where a price came from: Higgsfield's dollar amount, the rates in its sentence, or the model file. */
export type PriceSource = "api" | "parsed" | "model file";
export type Price = { usd: number; source: PriceSource };

/** A model plus its lowest price. usdFrom is null when the price isn't known; the model can't be used then. */
export type PricedModel = ModelInfo & { usdFrom: number | null };

export type ModelInfo = Omit<z.infer<typeof modelFileSchema>, "schema"> & { slug: string; schema: JsonSchema };
