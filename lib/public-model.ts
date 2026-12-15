import { initialValues, isMediaField, type FormValues, type JsonSchema } from "./json-schema";
import { mediaKind } from "./media";
import type { ModelInfo } from "./model-types";

// Narrows a model to what visitors may use: short videos at the cheapest resolution.
// The form is built from the narrowed schema, and the server checks the input against it again.

export function toPublicModel(model: ModelInfo, maxSeconds: number): ModelInfo {
  const properties = { ...model.schema.properties };

  const { resolution, duration } = properties;
  if (resolution && resolution.const === undefined) {
    const cheapest = model.cheap.resolution ?? resolution.enum?.[0];
    if (cheapest !== undefined) properties.resolution = { ...resolution, enum: [cheapest], default: cheapest };
  }
  if (duration && duration.const === undefined) {
    const start = model.cheap.duration ?? duration.minimum ?? maxSeconds;
    properties.duration = duration.enum
      ? { ...duration, enum: duration.enum.filter((d) => Number(d) > 0 && Number(d) <= maxSeconds), default: start }
      : { ...duration, minimum: duration.minimum ?? 1, maximum: Math.min(duration.maximum ?? maxSeconds, maxSeconds), default: start };
  }
  return { ...model, schema: { ...model.schema, properties } };
}

/** Readable messages for the two public caps. Pass the narrowed model. */
export function overPublicCaps(model: ModelInfo, input: FormValues, maxSeconds: number): string | null {
  const { resolution, duration } = model.schema.properties ?? {};
  if (duration && duration.const === undefined && Number(input.duration) > maxSeconds) return `Videos can be at most ${maxSeconds} seconds long here.`;
  if (resolution?.enum && input.resolution !== undefined && !resolution.enum.includes(input.resolution)) {
    return `Only ${resolution.enum.join(", ")} is available for ${model.label} here.`;
  }
  return null;
}

/** Duration and resolution decide the price, so never leave them to Higgsfield's (pricier) defaults. */
export function fillPriceFields(schema: JsonSchema, input: FormValues): FormValues {
  const filled = { ...input };
  for (const name of ["duration", "resolution"]) {
    const prop = schema.properties?.[name];
    if (filled[name] === undefined && prop && prop.const === undefined && prop.default !== undefined) filled[name] = prop.default;
  }
  return filled;
}

/** The cheapest complete input, with stand-ins for the prompt and media. Only used to ask for a "from" price. */
export function sampleInput(model: ModelInfo): FormValues {
  const { schema } = model;
  const input = initialValues(schema, model.cheap);
  const firstChoice = (schema.anyOf ?? schema.oneOf)?.[0]?.required ?? [];
  for (const name of [...(schema.required ?? []), ...firstChoice]) {
    const prop = schema.properties?.[name];
    if (!prop || input[name] !== undefined) continue;
    if (prop.const !== undefined) input[name] = prop.const;
    else if (isMediaField(name)) {
      const url = `https://example.com/sample.${{ image: "jpg", video: "mp4", audio: "wav" }[mediaKind(name, prop)]}`;
      input[name] = name.endsWith("_urls") || prop.type === "array" ? [url] : url;
    } else input[name] = prop.enum?.[0] ?? "sample";
  }
  return input;
}
