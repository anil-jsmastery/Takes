import { isMediaField, requiredFields, type FormValues } from "./json-schema";
import { isEditKind } from "./kinds";
import { isVideoField, mediaKind } from "./media";
import type { ModelInfo } from "./model-types";

/**
 * Where each field goes on the landing page's form: `main` next to the prompt, `more` under "More settings".
 * The prompt is not listed, because the page always shows it.
 */
export function generatorFields(model: ModelInfo, values: FormValues): { main: string[]; more: string[] } {
  const props = model.schema.properties ?? {};
  const editing = isEditKind(model.kind);
  const names = Object.keys(props).filter((name) => {
    if (name === "prompt" || props[name].const !== undefined) return false;
    // An edit's video is the one on top. The server takes one input video, so extra video fields are left out.
    return !(editing && isVideoField(name, props[name]));
  });

  // Main: media the model needs, and needed fields without a starting value (such as a style).
  const { always, either } = requiredFields(model.schema, values);
  const isMain = (name: string) => {
    if (isMediaField(name)) return always.has(name) || either.has(name);
    return always.has(name) && props[name].default === undefined && model.cheap[name] === undefined;
  };
  let main = names.filter(isMain);

  // A model made for images can have them all optional. Show them anyway.
  if (!main.some(isMediaField) && !editing && model.kind !== "text-to-video") {
    main = [...main, ...names.filter((n) => isMediaField(n) && mediaKind(n, props[n]) === "image")];
  }
  return { main, more: names.filter((n) => !main.includes(n)) };
}
