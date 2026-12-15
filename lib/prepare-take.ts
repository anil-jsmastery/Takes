import "server-only";
import { and, eq } from "drizzle-orm";
import { generations, getDb, type Take } from "@/db";
import { validate, type FormValues } from "./json-schema";
import { isEditKind } from "./kinds";
import { isVideoField } from "./media";
import type { ModelInfo, Price } from "./model-types";
import { findModel } from "./models";
import { priceOf } from "./pricing";
import { fillPriceFields } from "./price-input";
import { secondsOf } from "./versions";
import { videoFit } from "./video-fit";

// Only for videos whose real length we couldn't read: files run a little longer than asked (4 s came back as 4.46 s).
const EXTRA_SOURCE_SECONDS = 0.5;

/** price is null when nobody can tell us what this take costs. That is allowed; the confirm dialog says so. */
export type PreparedTake = { model: ModelInfo; input: FormValues; parent: Take | null; price: Price | null };

/**
 * Checks a take's input against the model's schema and works out its price. Spends nothing.
 * The price preview and the real submit both use this, so they always agree.
 */
export async function prepareTake(modelSlug: string, values: FormValues): Promise<PreparedTake | { error: string }> {
  const model = findModel(modelSlug);
  if (!model) return { error: "Unknown model." };
  if (model.access || model.hidden) return { error: `${model.label} can't be used: ${model.access ?? "it isn't available."}` };

  const filled = Object.entries(values ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== "");
  const input = fillPriceFields(model, Object.fromEntries(filled));
  // Unknown fields are refused here, not sent. Many schemas don't say so themselves.
  const unknown = Object.keys(input).filter((name) => !model.schema.properties?.[name]);
  if (unknown.length) return { error: `Not a field of this model: ${unknown.join(", ")}` };
  const problems = validate(model.schema, input);
  if (problems.length) return { error: problems.join(". ") };

  const source = await findSource(model, input);
  if ("error" in source) return source;

  return { model, input, parent: source.parent, price: await priceOf(model, input, source.seconds) };
}

/**
 * A video input must be one of our own finished takes: it becomes the edit's parent,
 * and its length decides the price. An edit model must also be able to use its size and length.
 */
async function findSource(model: ModelInfo, input: FormValues): Promise<{ parent: Take | null; seconds: number | null } | { error: string }> {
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

  const fit = isEditKind(model.kind) ? videoFit(model, parent) : null;
  if (fit?.state === "no") return { error: `${model.label} can't edit this video. ${fit.text}.` };

  if (parent.videoSeconds) return { parent, seconds: parent.videoSeconds };
  const seconds = await secondsOf(parent);
  return { parent, seconds: seconds === null ? null : seconds + EXTRA_SOURCE_SECONDS };
}
