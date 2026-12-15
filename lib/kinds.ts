// What each kind of model does. Safe to import in the browser and on the server.

/** Kinds that change or continue a finished video, as grouped in the edit menu. All other kinds make a new one. */
export const EDIT_GROUPS = [
  { label: "Video edit", hint: "Change what's in the video with a prompt", kinds: ["video-edit"] },
  { label: "Extend", hint: "Make the video longer", kinds: ["video-extend"] },
  { label: "Motion transfer", hint: "Copy movement from one video to another subject", kinds: ["motion-transfer", "motion-control"] },
  { label: "Object swap", hint: "Replace an object in the video", kinds: ["object-swap"] },
  { label: "Restyle", hint: "Change the visual style", kinds: ["restyle"] },
];
export const isEditKind = (kind: string) => EDIT_GROUPS.some((group) => group.kinds.includes(kind));

/** Kinds that use your files as a guide, e.g. reference-to-video and image-reference. */
export const isReferenceKind = (kind: string) => kind.includes("reference");

/** The model that is selected when the page opens: the cheapest one to test with. */
export const DEFAULT_MODEL = "minimax-h3-lite-t2v";

/** The model that "Edit this video" selects: the cheapest video edit for the same length. */
export const DEFAULT_EDIT_MODEL = "happy-wan-edit";

/** "text-to-video" → "text to video" */
export const kindText = (kind: string) => kind.replaceAll("-", " ");
