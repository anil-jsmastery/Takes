import { isMediaField, requiredFields, type FormValues } from "./json-schema";
import { isEditKind, isReferenceKind } from "./kinds";
import { isVideoField } from "./media";
import type { ModelInfo } from "./model-types";
import { sizeField } from "./output-size";

/** Settings people look for first. They decide the video's shape, length and price. */
const FIRST_SETTINGS = ["aspect_ratio", "duration"];

/**
 * Where each field goes on the landing page's form: `main` next to the prompt, `more` under "More settings".
 * The prompt, the start image (`startField`) and an edit's output size are not listed, because the page always shows them.
 */
export function generatorFields(model: ModelInfo, values: FormValues, startField?: string): { main: string[]; more: string[] } {
  const props = model.schema.properties ?? {};
  const editing = isEditKind(model.kind);
  const names = Object.keys(props).filter((name) => {
    if (editing && name === sizeField(model)) return false;
    if (name === "prompt" || name === startField || props[name].const !== undefined) return false;
    // An edit's video is the one on top. The server takes one input video, so extra video fields are left out.
    return !(editing && isVideoField(name, props[name]));
  });

  // Main: media the model needs, and needed fields without a starting value (such as a style).
  const { always, either } = requiredFields(model.schema, values);
  const isMain = (name: string) => {
    if (FIRST_SETTINGS.includes(name)) return true;
    // A reference model is about its files, so they are all in view.
    // "Either a first or a last frame": the start image covers it, so the last frame is an extra.
    if (isMediaField(name)) return always.has(name) || isReferenceKind(model.kind) || (either.has(name) && !startField);
    return always.has(name) && props[name].default === undefined && model.cheap[name] === undefined;
  };
  const main = names.filter(isMain);

  return { main, more: names.filter((n) => !main.includes(n)) };
}
