"use client";

import type { FormValues } from "./json-schema";

// Lets a gallery card fill the "New take" form, which lives in another part of the page.
// The card sends a browser event; the form listens for it.

export type FillRequest =
  | { type: "reuse"; modelPath: string; values: FormValues } // "Reuse settings"
  | { type: "media"; url: string; media: "video" | "image" }; // "Use as input"

const EVENT = "takes:fill";

export function requestFill(req: FillRequest) {
  window.dispatchEvent(new CustomEvent<FillRequest>(EVENT, { detail: req }));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function onFill(callback: (req: FillRequest) => void) {
  const listener = (e: Event) => callback((e as CustomEvent<FillRequest>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
