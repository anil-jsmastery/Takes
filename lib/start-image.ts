// The image a new video starts from, and how models' settings carry over. Safe to import in the browser.
import { followInputRatio, ratiosOf } from "./aspect";
import { initialValues, isMediaField, validate, type FormValues, type JsonSchema } from "./json-schema";
import { isEditKind } from "./kinds";
import { isVideoField, mediaKind } from "./media";
import type { ModelInfo, PricedModel } from "./model-types";
import { needsFile } from "./needs";

/** Stands in for the image field of a model that has none, so the drop zone can always be shown. */
const NO_FIELD: { name: string; prop: JsonSchema } = { name: "start_image_url", prop: { type: "string" } };

/** The field that takes the start image: the needed one, or the first one that isn't an end frame. */
export function startImageField(model: ModelInfo): string | undefined {
  const names = Object.entries(model.schema.properties ?? {}).flatMap(([name, prop]) =>
    isMediaField(name) && mediaKind(name, prop) === "image" && !/^(end|last)_/.test(name) ? [name] : [],
  );
  return names.find((name) => model.schema.required?.includes(name)) ?? names.find((name) => name.endsWith("_url")) ?? names[0];
}

/** The name and schema the drop zone works with. */
export function startImageInput(model: ModelInfo) {
  const name = startImageField(model);
  return name ? { name, prop: model.schema.properties![name] } : NO_FIELD;
}

/** True for a field that holds a list of images instead of one. */
export const takesMany = (name: string, prop: JsonSchema) => name.endsWith("_urls") || prop.type === "array";

/** How many start images fit. A model without an image field keeps one, so it isn't lost when the model changes again. */
export function imageRoom(model: ModelInfo) {
  const { name, prop } = startImageInput(model);
  return takesMany(name, prop) ? (prop.maxItems ?? 10) : 1;
}

/** The same model's image-to-video version: kling-video/v3.0-turbo/text-to-video → …/image-to-video. */
export function imageVersionOf(model: PricedModel, models: PricedModel[]) {
  if (model.kind !== "text-to-video") return undefined;
  const path = model.path.replace("text-to-video", "image-to-video");
  return models.find((m) => m.path === path && !m.blocked);
}

/** The same model's text-to-video version, for when there is no file: …/reference-to-video → …/text-to-video. */
export function textVersionOf(model: PricedModel, models: PricedModel[]) {
  const path = model.path.replace(/(image|reference)-to-video/, "text-to-video");
  return path === model.path ? undefined : models.find((m) => m.path === path && !m.blocked);
}

/** A model's starting values. From an image, the video follows the image's shape when the model can do that. */
export function startValues(model: ModelInfo): FormValues {
  const values = initialValues(model.schema, model.cheap);
  const follow = model.kind === "image-to-video" ? followInputRatio(model) : undefined;
  return follow ? { ...values, aspect_ratio: follow } : values;
}

/** The settings of one model that another one accepts too, e.g. the duration and the resolution. */
export function carrySettings(from: ModelInfo, values: FormValues, to: ModelInfo): FormValues {
  const carried: FormValues = {};
  for (const [name, prop] of Object.entries(to.schema.properties ?? {})) {
    const value = values[name];
    if (name === "prompt" || isMediaField(name) || value === undefined || prop.const !== undefined) continue;
    // A ratio nobody picked must not crop the image.
    if (name === "aspect_ratio" && (followInputRatio(to) || value === startValues(from)[name])) continue;
    if (validate(prop, value).length === 0) carried[name] = value;
  }
  return carried;
}

/** What a model needs from you and which shapes it makes, for the tags in the model menu. */
export function modelTags(model: ModelInfo): string[] {
  const editing = isEditKind(model.kind);
  const props = Object.entries(model.schema.properties ?? {});
  const hasPrompt = props.some(([name]) => name === "prompt");
  const hasVideo = props.some(([name, prop]) => isVideoField(name, prop));
  const ratios = ratiosOf(model).length;
  return [
    editing && "Uses this video",
    hasPrompt && (editing ? "+ Prompt" : "Prompt"),
    startImageField(model) !== undefined && "+ Image",
    !editing && hasVideo && "+ Video",
    needsFile(model) && "Needs a file",
    ratios > 0 ? `${ratios} ${ratios === 1 ? "ratio" : "ratios"}` : editing && "Keeps original shape",
  ].filter((tag): tag is string => tag !== false);
}
