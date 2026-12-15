import "server-only";
import { and, eq } from "drizzle-orm";
import { generations, getDb, type Take } from "@/db";
import { validate, type FormValues } from "./json-schema";
import { publicMaxSeconds } from "./limits";
import { isVideoField } from "./media";
import type { ModelInfo, PriceSource } from "./model-types";
import { findModel } from "./models";
import { priceOf } from "./pricing";
import { fillPriceFields, overPublicCaps, toPublicModel } from "./public-model";
import { secondsOf } from "./versions";

// Finished files run a little longer than asked (4 s came back as 4.46 s), and input seconds can be billed.
const EXTRA_SOURCE_SECONDS = 0.5;

export type PreparedTake = { model: ModelInfo; input: FormValues; parent: Take | null; usd: number; source: PriceSource };

/**
 * Checks a take's input against the public rules and works out its price. Spends nothing.
 * The price preview and the real submit both use this, so they always agree.
 */
export async function prepareTake(modelSlug: string, values: FormValues): Promise<PreparedTake | { error: string }> {
  const found = findModel(modelSlug);
  if (!found) return { error: "Unknown model." };
  const maxSeconds = publicMaxSeconds();
  const model = toPublicModel(found, maxSeconds);

  const filled = Object.entries(values ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== "");
  const input = fillPriceFields(model.schema, Object.fromEntries(filled));
  const over = overPublicCaps(model, input, maxSeconds);
  if (over) return { error: over };
  const problems = validate(model.schema, input); // unknown fields are refused here, not sent
  if (problems.length) return { error: problems.join(". ") };

  const source = await findSource(model, input, maxSeconds);
  if ("error" in source) return source;

  const price = await priceOf(model, input, source.seconds);
  if (!price) return { error: `${model.label} can't be used here, because its price isn't known.` };
  return { model, input, parent: source.parent, ...price };
}

/**
 * A video input must be one of our own finished takes. Its length decides the price of an edit,
 * and we don't know the length of a video from anywhere else.
 */
async function findSource(model: ModelInfo, input: FormValues, maxSeconds: number): Promise<{ parent: Take | null; seconds: number | null } | { error: string }> {
  const urls = Object.entries(model.schema.properties ?? {})
    .filter(([name, prop]) => isVideoField(name, prop))
    .flatMap(([name]) => input[name] ?? [])
    .filter((v): v is string => typeof v === "string");
  if (!urls.length) return { parent: null, seconds: 0 };
  if (urls.length > 1) return { error: "Use one input video at a time." };

  const [parent] = await getDb()
    .select()
    .from(generations)
    .where(and(eq(generations.resultUrl, urls[0]), eq(generations.status, "completed")));
  if (!parent) return { error: "Only videos made here can be edited." };
  if (parent.expiresAt && parent.expiresAt.getTime() <= Date.now()) return { error: "This video has expired, so it can't be edited any more." };

  const seconds = await secondsOf(parent);
  if (seconds !== null && seconds > maxSeconds) return { error: `Only videos up to ${maxSeconds} seconds can be edited here.` };
  return { parent, seconds: seconds === null ? null : seconds + EXTRA_SOURCE_SECONDS };
}
