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
  access: z.string().optional(), // e.g. "needs sales access"; shown as a note on the form
  schemaFrom: z.literal("page-text").optional(),
});

export type ModelInfo = Omit<z.infer<typeof modelFileSchema>, "schema"> & { slug: string; schema: JsonSchema };
