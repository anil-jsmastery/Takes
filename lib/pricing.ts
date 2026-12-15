import "server-only";
import { estimate } from "./higgsfield";
import { validate, type FormValues } from "./json-schema";
import { publicMaxSeconds } from "./limits";
import { videoFieldOf } from "./media";
import type { ModelInfo, Price, PricedModel } from "./model-types";
import { loadModels } from "./models";
import { sampleInput, toPublicModel } from "./public-model";

/**
 * What one take costs in USD and where that number came from, or null when there is no known number.
 * 1. Higgsfield's free estimate: a dollar amount, or per-second rates in a sentence we can read.
 * 2. Otherwise the `pricing` block in the model file.
 * `sourceSeconds` is the length of the input video: 0 when there is none, null when we don't know it.
 */
export async function priceOf(model: ModelInfo, input: FormValues, sourceSeconds: number | null): Promise<Price | null> {
  const quoted = await estimate(model.path, input);
  if (quoted) return quoted;

  const rate = model.pricing?.usdPerSecond[String(input.resolution)];
  if (!rate) return null;
  const asked = Number(input.duration);
  const outputSeconds = asked > 0 ? asked : sourceSeconds; // edits are as long as their input video
  if (!outputSeconds) return null;
  if (!model.pricing?.inputSecondsBilled) return { usd: rate * outputSeconds, source: "model file" };
  return sourceSeconds === null ? null : { usd: rate * (outputSeconds + sourceSeconds), source: "model file" };
}

const SAMPLE_SOURCE_SECONDS = 4.5; // "from" price of an edit: our shortest videos are about this long
const HOUR_MS = 60 * 60_000;
const priceCache = new Map<string, { usd: number | null; until: number }>();

/** The model's lowest price. Remembered for an hour, or for a minute when the price is missing. */
async function usdFrom(model: ModelInfo): Promise<number | null> {
  const cached = priceCache.get(model.path);
  if (cached && cached.until > Date.now()) return cached.usd;

  const input = sampleInput(model);
  const fits = validate(model.schema, input).length === 0; // false when the model can't make a video this short
  const price = fits ? await priceOf(model, input, videoFieldOf(model.schema) ? SAMPLE_SOURCE_SECONDS : 0).catch(() => null) : null;
  const usd = price?.usd ?? null;
  priceCache.set(model.path, { usd, until: Date.now() + (usd === null ? 60_000 : HOUR_MS) });
  return usd;
}

/** Models of these kinds, narrowed to the public limits, cheapest first (text-to-video before image-to-video). Models without a price come last. */
export async function loadPricedModels(kinds: string[]): Promise<PricedModel[]> {
  const models = loadModels().filter((m) => kinds.includes(m.kind));
  const priced = await Promise.all(
    models.map(async (m) => {
      const model = toPublicModel(m, publicMaxSeconds());
      return { ...model, usdFrom: await usdFrom(model) };
    }),
  );
  return priced.sort((a, b) => (a.usdFrom ?? Infinity) - (b.usdFrom ?? Infinity) || b.kind.localeCompare(a.kind));
}
