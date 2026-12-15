import { isMediaField, type JsonSchema } from "./json-schema";

// Media rules for *_url / *_urls fields. Safe to import in the browser and on the server.

export type MediaKind = "image" | "video" | "audio";

// The upload formats we accept. Higgsfield's file-uploads docs accept these too.
export const UPLOAD_TYPES: Record<MediaKind, readonly string[]> = {
  image: ["image/jpeg", "image/png", "image/webp"],
  video: ["video/mp4"],
  audio: ["audio/wav", "audio/x-wav"],
};

// Vercel refuses requests over 4.5 MB. Images are shrunk in the browser first (lib/shrink-image.ts).
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_TEXT = "4 MB";

// A local file waiting to be uploaded is stored in the form as "pending-upload:<id>".
export const PENDING_PREFIX = "pending-upload:";
export const isPending = (v: unknown): v is string => typeof v === "string" && v.startsWith(PENDING_PREFIX);

/** Guesses image, video or audio from the field name, then its title and description. */
export function mediaKind(name: string, prop: JsonSchema): MediaKind {
  if (/video/.test(name)) return "video";
  if (/audio|voice|sound|music/.test(name)) return "audio";
  if (/image|frame|photo|picture/.test(name)) return "image";
  const text = `${prop.title ?? ""} ${prop.description ?? ""} ${prop.items?.description ?? ""}`.toLowerCase();
  if (/video|clip/.test(text)) return "video";
  if (/audio|voice|sound/.test(text)) return "audio";
  return "image";
}

/** True for a field like video_url / video_urls that can take a finished take. */
export function isVideoField(name: string, prop: JsonSchema) {
  return isMediaField(name) && mediaKind(name, prop) === "video";
}

/** The model's main video input, e.g. video_url on an edit model. A required one comes before optional references. */
export function videoFieldOf(schema: JsonSchema) {
  const names = Object.entries(schema.properties ?? {}).flatMap(([name, prop]) => (isVideoField(name, prop) ? [name] : []));
  return names.find((name) => schema.required?.includes(name)) ?? names[0];
}

/** Swaps every pending upload for `replace(id)`. Works on single values and arrays. */
export function mapPending(values: Record<string, unknown>, replace: (value: string) => string) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(values)) {
    if (isPending(v)) out[k] = replace(v);
    else if (Array.isArray(v)) out[k] = v.map((x) => (isPending(x) ? replace(x) : x));
    else out[k] = v;
  }
  return out;
}
