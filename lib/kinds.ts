// What each kind of model does. Safe to import in the browser and on the server.

/** Kinds that change or continue a finished video. All other kinds make a new one. */
const EDIT_KINDS = ["video-edit", "video-extend", "motion-transfer", "motion-control", "object-swap", "restyle"];
export const isEditKind = (kind: string) => EDIT_KINDS.includes(kind);

/** The model that is selected when the page opens: the cheapest one to test with. */
export const DEFAULT_MODEL = "minimax-h3-lite-t2v";

/** "text-to-video" → "text to video" */
export const kindText = (kind: string) => kind.replaceAll("-", " ");
