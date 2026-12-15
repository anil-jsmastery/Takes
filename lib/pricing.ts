import "server-only";
import { estimate } from "./higgsfield";
import { validate, type FormValues } from "./json-schema";
import { publicMaxSeconds } from "./limits";
import { videoFieldOf } from "./media";
import type { ModelInfo, PricedModel } from "./model-types";
import { loadModels } from "./models";
import { sampleInput, toPublicModel } from "./public-model";

/**
 * What one take costs in USD, or null when there is no known number.
 * 1. Higgsfield's free estimate, when it returns a dollar amount.
 * 2. Otherwise the per-second price in the model file (many models answer the estimate with text only).
 * `sourceSeconds` is the length of the input video: 0 when there is none, null when we don't know it.
 */
export async function priceOf(model: ModelInfo, input: FormValues, sourceSeconds: number | null): Promise<number | null> {
  const usd = await estimate(model.path, input);
  if (usd !== null) return usd;

  const rate = model.price?.usdPerSecond[String(input.resolution)];
  if (!rate) return null;
  const asked = Number(input.duration);
  const outputSeconds = asked > 0 ? asked : sourceSeconds; // edits are as long as their input video
  if (!outputSeconds) return null;
  if (!model.price?.inputSecondsBilled) return rate * outputSeconds;
  return sourceSeconds === null ? null : rate * (outputSeconds + sourceSeconds);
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
  const usd = fits ? await priceOf(model, input, videoFieldOf(model.schema) ? SAMPLE_SOURCE_SECONDS : 0).catch(() => null) : null;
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
