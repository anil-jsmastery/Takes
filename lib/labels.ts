// Plain words for the models' field names. Safe to import in the browser and on the server.
// Raw names such as image_urls are only shown on /lab.
import type { JsonSchema } from "./json-schema";

const LABELS: Record<string, string> = {
  prompt: "Prompt",
  image_url: "Image(s)",
  image_urls: "Image(s)",
  first_frame_url: "First frame",
  end_image_url: "Last frame",
  last_image_url: "Last frame",
  last_frame_url: "Last frame",
  video_url: "Reference video(s)",
  video_urls: "Reference video(s)",
  audio_url: "Audio",
  audio_urls: "Audio",
  file_url: "Reference document",
  link_url: "Reference web page",
};

/** "generate_audio" → "Generate audio" */
const spaced = (name: string) => name.charAt(0).toUpperCase() + name.slice(1).replaceAll("_", " ");

/** The label of a field: ours, then the schema's title, then the name in normal words. */
export function fieldLabel(name: string, schema?: JsonSchema): string {
  // With a list of images next to it, the single image is the first frame.
  if (name === "image_url" && schema?.properties?.image_urls) return "First frame";
  return LABELS[name] ?? schema?.properties?.[name]?.title ?? spaced(name);
}

/** A take's saved error in plain words. Older ones have a doubled full stop. */
export const errorText = (error: string) => plainText(error).replace(/(?<!\.)\.\.(?!\.)/g, ".");

/** Puts labels in place of the raw names in a message: "image_urls[0] must be a URL" → "Image(s) 1 must be a URL". */
export function plainText(text: string, schema?: JsonSchema): string {
  return text
    .replace(/(?<![\w/.:=?&-])([a-z][a-z0-9]*(?:_[a-z0-9]+)+)(?![\w/=-])/g, (name) => fieldLabel(name, schema))
    .replace(/\[(\d+)\]/g, (_, i) => ` ${Number(i) + 1}`)
    .replace(/(^|\. )([a-z])/g, (_, before, letter) => before + letter.toUpperCase());
}
