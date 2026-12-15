"use client";

import { useSyncExternalStore } from "react";

// The same widths as Tailwind's sm: and lg:, so this always agrees with "sm:grid-cols-2 lg:grid-cols-3".
const TWO = "(min-width: 40rem)";
const THREE = "(min-width: 64rem)";

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(TWO), window.matchMedia(THREE)];
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () => queries.forEach((q) => q.removeEventListener("change", onChange));
}

const count = () => (window.matchMedia(THREE).matches ? 3 : window.matchMedia(TWO).matches ? 2 : 1);

/** How many columns Explore has at this screen width. Null on the server, which doesn't know the width. */
export const useColumnCount = () => useSyncExternalStore(subscribe, count, () => null);
