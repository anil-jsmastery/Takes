import type { FormValues } from "./json-schema";
import type { Pricing } from "./model-types";

/**
 * What one take costs in USD, or null when the rates don't cover these settings.
 * `sourceSeconds` is the length of the input video: 0 when there is none, null when we don't know it.
 */
export function usdFor(pricing: Pricing, input: FormValues, sourceSeconds: number | null): number | null {
  const hasVideo = sourceSeconds !== 0;
  const audioOn = input.generate_audio === true || input.sound === "on";
  const outputRates =
    (hasVideo && pricing.usdPerSecondWithVideo) || (audioOn && pricing.usdPerSecondWithAudio) || pricing.usdPerSecond;

  const key = rateKey(outputRates, input);
  const rate = outputRates[key];
  const seconds = outputSeconds(pricing, input, sourceSeconds);
  if (!rate || !seconds) return null;

  let usd = rate * seconds;
  if (input.dynamic_range === "hdr") usd += (pricing.hdrExtra?.[key] ?? 0) * seconds;

  if (hasVideo && billsInputVideo(pricing, input)) {
    const inputRate = pricing.usdPerInputSecond?.[key] ?? rate;
    if (sourceSeconds === null) return null;
    usd += inputRate * (pricing.inputAtLeastOutput ? Math.max(sourceSeconds, seconds) : sourceSeconds);
  }

  if (pricing.extraImages && Array.isArray(input.image_urls)) {
    usd += Math.max(0, input.image_urls.length - pricing.extraImages.included) * pricing.extraImages.usdEach;
  }
  return usd;
}

/** Which rate applies. Models with one fixed resolution have no field for it, and one rate. */
function rateKey(rates: Record<string, number>, input: FormValues) {
  const keys = Object.keys(rates);
  return String(input.resolution ?? input.mode ?? (keys.length === 1 ? keys[0] : ""));
}

/** True when the input video's seconds are paid for too, with these settings. */
export function billsInputVideo(pricing: Pricing, input: FormValues) {
  const key = rateKey(pricing.usdPerSecondWithVideo ?? pricing.usdPerSecond, input);
  return pricing.inputSecondsBilled === true || pricing.usdPerInputSecond?.[key] !== undefined;
}

/** The requested duration, the sum of a multi-shot prompt, or the length of the edited video. */
function outputSeconds(pricing: Pricing, input: FormValues, sourceSeconds: number | null): number | null {
  if (input.multi_shots === true && Array.isArray(input.multi_prompt)) {
    return input.multi_prompt.reduce((sum: number, shot) => sum + (Number(shot?.duration) || 0), 0);
  }
  const asked = Number(input.duration);
  if (asked > 0) return asked;
  if (sourceSeconds === null) return null;
  const capped = Math.min(sourceSeconds, pricing.maxSourceSeconds ?? Infinity);
  if (pricing.sourceSeconds === "rounded up") return Math.ceil(capped);
  return pricing.sourceSeconds === "rounded" ? Math.round(capped) : capped;
}
