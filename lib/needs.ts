// What a model still needs before it can run, read from its schema's own rules. Safe to import in the browser.
import { buildBody, initialValues, isMediaField, validate, type FormValues, type JsonSchema } from "./json-schema";
import { isReferenceKind } from "./kinds";
import { plainText } from "./labels";
import { mediaKind, type MediaKind } from "./media";
import type { ModelInfo } from "./model-types";
import { fillPriceFields } from "./price-input";

const KINDS: MediaKind[] = ["image", "video", "audio"];

/** Everything the schema says is wrong with this input. Settings we fill in ourselves don't count as missing. */
export const problemsOf = (model: ModelInfo, input: FormValues) => validate(model.schema, fillPriceFields(model, input));

function sampleFile(name: string, prop: JsonSchema) {
  const url = "https://example.com/sample";
  return name.endsWith("_urls") || prop.type === "array" ? [url] : url;
}

/** The kinds of file that would help: each is tried in turn, so this always agrees with the schema. Empty when no file is missing. */
export function missingFiles(model: ModelInfo, input: FormValues): MediaKind[] {
  const now = problemsOf(model, input).length;
  if (!now) return [];
  const helps = Object.entries(model.schema.properties ?? {}).flatMap(([name, prop]) => {
    if (!isMediaField(name) || input[name] !== undefined) return [];
    const better = problemsOf(model, { ...input, [name]: sampleFile(name, prop) }).length < now;
    return better ? [mediaKind(name, prop)] : [];
  });
  return KINDS.filter((kind) => helps.includes(kind));
}

/** True for a reference model that can't run on a prompt alone. */
export const needsFile = (model: ModelInfo) =>
  isReferenceKind(model.kind) && missingFiles(model, buildBody(model.schema, { ...initialValues(model.schema, model.cheap), prompt: "sample" })).length > 0;

/** The line at the top of a reference model's form. */
export function referenceHint(model: ModelInfo) {
  const kinds = Object.entries(model.schema.properties ?? {}).flatMap(([name, prop]) => (isMediaField(name) ? [mediaKind(name, prop)] : []));
  const files = [kinds.includes("image") && "images", kinds.includes("video") && "videos"].filter(Boolean).join("/");
  return `Uses your ${files} as a guide for the subject or style.${needsFile(model) ? " Needs at least one file." : ""}`;
}

/** "image, video or audio" */
const orList = (words: string[]) => (words.length > 1 ? `${words.slice(0, -1).join(", ")} or ${words.at(-1)}` : words[0]);

/** Why this can't be sent yet, as one message in plain words. Null when the input is complete. */
export function missingText(model: ModelInfo, input: FormValues, editing: boolean): string | null {
  const problems = problemsOf(model, input);
  if (!problems.length) return null;

  const files = missingFiles(model, input);
  if (files.length) {
    const what = isReferenceKind(model.kind) ? `a reference ${orList(files)}` : `${files[0] === "video" ? "a" : "an"} ${orList(files)}`;
    return `This model needs ${what}. Add one, or pick ${editing ? "another edit model" : "a text-to-video model"}.`;
  }
  const withPrompt = problemsOf(model, { ...input, prompt: "sample" });
  if (input.prompt === undefined && withPrompt.length < problems.length) {
    return editing ? "Describe the change you want first." : "This model needs a prompt too. Describe your video.";
  }
  return plainText(problems[0], model.schema);
}
