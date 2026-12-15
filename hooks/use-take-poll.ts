"use client";

import { useEffect, useState } from "react";
import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";

const FAST_MS = 3_000; // poll every 3 s...
const SLOW_MS = 15_000; // ...then every 15 s after 10 minutes
const SLOW_AFTER_MS = 10 * 60_000;

/**
 * Polls /api/generations/[id] until the take reaches a final status.
 * Pass the take you already have (from the server or from createTake).
 */
export function useTakePoll(initial: TakeJson | null) {
  const [take, setTake] = useState(initial);
  const [slow, setSlow] = useState(false);

  // When the caller hands us a different take, start over with it.
  const [initialId, setInitialId] = useState(initial?.id);
  if (initial?.id !== initialId) {
    setInitialId(initial?.id);
    setTake(initial);
    setSlow(false);
  }

  const id = take?.id;
  const done = !take || isDone(take.status);
  const startedAt = take ? new Date(take.submittedAt ?? take.createdAt).getTime() : 0;

  useEffect(() => {
    if (!id || done) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function tick() {
      try {
        const res = await fetch(`/api/generations/${id}`, { cache: "no-store" });
        const next = res.ok ? ((await res.json()) as TakeJson) : null;
        if (next && !stopped) setTake(next); // stopped: another take (or none) is shown now
      } catch {
        // Network blip: try again on the next tick.
      }
      if (stopped) return;
      const isSlow = Date.now() - startedAt > SLOW_AFTER_MS;
      setSlow(isSlow);
      timer = setTimeout(tick, isSlow ? SLOW_MS : FAST_MS);
    }

    timer = setTimeout(tick, 1000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [id, done, startedAt]);

  return { take, slow, setTake };
}
