import { initialValues, isMediaField, type FormValues } from "./json-schema";
import { mediaKind } from "./media";
import type { ModelInfo } from "./model-types";

/** Duration and resolution decide the price, so never leave them to Higgsfield's (pricier) defaults. */
export function fillPriceFields(model: ModelInfo, input: FormValues): FormValues {
  const filled = { ...input };
  for (const name of ["duration", "resolution"]) {
    const prop = model.schema.properties?.[name];
    const start = model.cheap[name] ?? prop?.default;
    if (filled[name] === undefined && prop && prop.const === undefined && start !== undefined) filled[name] = start;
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
