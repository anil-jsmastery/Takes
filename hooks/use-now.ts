"use client";

import { useEffect, useState } from "react";

/** The current time in ms, updated every `everyMs` while `running` is true. */
export function useNow(running = true, everyMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(t);
  }, [running, everyMs]);
  return now;
}
