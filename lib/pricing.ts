import "server-only";
import { estimate } from "./higgsfield";
import { validate, type FormValues } from "./json-schema";
import type { ModelInfo, Price, PricedModel } from "./model-types";
import { menuModels } from "./models";
import { sampleInput, sampleSourceSeconds } from "./price-input";
import { usdFor } from "./price-math";
import { parsePricing } from "./price-text";

/**
 * What one take costs in USD and where that number came from, or null when there is no known number.
 * 1. "api": Higgsfield's free estimate gives a dollar amount.
 * 2. "parsed": the estimate gives its rates in words, and we do the sum.
 * 3. "model file": otherwise, the `pricing` in the model file.
 * `sourceSeconds` is the length of the input video: 0 when there is none, null when we don't know it.
 */
export async function priceOf(model: ModelInfo, input: FormValues, sourceSeconds: number | null): Promise<Price | null> {
  const quoted = await estimate(model.path, input);
  if (quoted && "usd" in quoted) return { usd: quoted.usd, source: "api" };

  const rates = quoted && parsePricing(quoted.text, model.schema);
  const parsed = rates && usdFor(rates, input, sourceSeconds);
  if (parsed) return { usd: parsed, source: "parsed" };

  const usd = model.pricing && usdFor(model.pricing, input, sourceSeconds);
  return usd ? { usd, source: "model file" } : null;
}

const HOUR_MS = 60 * 60_000;
const priceCache = new Map<string, { usd: number | null; until: number }>();

/** The model's lowest price, from its file. Only models without one ask Higgsfield, and we remember the answer. */
async function usdFrom(model: ModelInfo): Promise<number | null> {
  const input = sampleInput(model);
  if (validate(model.schema, input).length) return null; // the model file's cheap values don't match its schema
  const sourceSeconds = sampleSourceSeconds(model, input);
  const fromFile = model.pricing && usdFor(model.pricing, input, sourceSeconds);
  if (fromFile) return fromFile;

  const cached = priceCache.get(model.path);
  if (cached && cached.until > Date.now()) return cached.usd;
  const usd = (await priceOf(model, input, sourceSeconds).catch(() => null))?.usd ?? null;
  priceCache.set(model.path, { usd, until: Date.now() + (usd === null ? 60_000 : HOUR_MS) });
  return usd;
}

const AT_ONCE = 6; // Higgsfield allows 20 requests at a time per key

// The most used kinds first; the rest follow by name.
const KIND_ORDER = ["text-to-video", "image-to-video", "reference-to-video", "video-edit", "video-extend"];
const kindRank = (kind: string) => (KIND_ORDER.includes(kind) ? KIND_ORDER.indexOf(kind) : KIND_ORDER.length);

function byMenuOrder(a: PricedModel, b: PricedModel) {
  return (
    Number(a.blocked !== null) - Number(b.blocked !== null) || // models that can't be used go last
    kindRank(a.kind) - kindRank(b.kind) ||
    a.kind.localeCompare(b.kind) ||
    (a.usdFrom ?? 0) - (b.usdFrom ?? 0) ||
    a.label.localeCompare(b.label)
  );
}

/** Every model that isn't hidden, with its lowest price, in menu order: by kind, then cheapest first. */
export async function loadPricedModels(): Promise<PricedModel[]> {
  const waiting = menuModels();
  const priced: PricedModel[] = [];
  async function work() {
    for (let model = waiting.shift(); model; model = waiting.shift()) {
      const usd = model.access ? null : await usdFrom(model);
      priced.push({ ...model, usdFrom: usd, blocked: model.access ?? (usd === null ? "No price found for this model." : null) });
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  return priced.sort(byMenuOrder);
}
