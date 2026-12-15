import { buildBody, initialValues, isMediaField, requiredFields, type FormValues } from "./json-schema";
import { isVideoField, mediaKind } from "./media";
import type { ModelInfo } from "./model-types";

/** Duration, resolution and audio decide the price, so never leave them to Higgsfield's (pricier) defaults. */
export function fillPriceFields(model: ModelInfo, input: FormValues): FormValues {
  const filled = { ...input };
  for (const name of new Set(["duration", "resolution", ...Object.keys(model.cheap)])) {
    const prop = model.schema.properties?.[name];
    const start = model.cheap[name] ?? prop?.default;
    if (filled[name] === undefined && prop && prop.const === undefined && start !== undefined) filled[name] = start;
  }
  return filled;
}

/** The cheapest complete input, with stand-ins for the prompt and media. Only used to ask for a "from" price. */
export function sampleInput(model: ModelInfo): FormValues {
  const { schema } = model;
  const input = buildBody(schema, initialValues(schema, model.cheap)); // without empty defaults such as []
  const { always, either } = requiredFields(schema, input);
  const alreadyFilled = [...either].some((name) => input[name] !== undefined);
  for (const name of [...always, ...(alreadyFilled ? [] : [...either].slice(0, 1))]) {
    const prop = schema.properties?.[name];
    if (!prop || input[name] !== undefined) continue;
    if (prop.const !== undefined) input[name] = prop.const;
    else if (model.choices?.[name]) input[name] = model.choices[name][0].value;
    else if (isMediaField(name)) {
      const url = `https://example.com/sample.${{ image: "jpg", video: "mp4", audio: "wav" }[mediaKind(name, prop)]}`;
      input[name] = name.endsWith("_urls") || prop.type === "array" ? [url] : url;
    } else if (prop.format === "uuid") input[name] = "00000000-0000-0000-0000-000000000000";
    else input[name] = prop.enum?.[0] ?? "sample";
  }
  return buildBody(schema, input);
}

const SAMPLE_SOURCE_SECONDS = 4.5; // our shortest videos are about this long

/** The length of the sample's input video: 0 when it has none. */
export function sampleSourceSeconds(model: ModelInfo, sample: FormValues) {
  const hasVideo = Object.entries(model.schema.properties ?? {}).some(([name, prop]) => isVideoField(name, prop) && sample[name] !== undefined);
  return hasVideo ? SAMPLE_SOURCE_SECONDS : 0;
}
