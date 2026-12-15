"use client";

import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { formatDuration, formatExpiry, tookText } from "@/lib/format";
import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";

/** The take you just started: status, elapsed time, and the video when it's ready. */
export function CurrentTake({ take, slow }: { take: TakeJson; slow: boolean }) {
  const now = useNow(!isDone(take.status));
  const started = new Date(take.submittedAt ?? take.createdAt).getTime();

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <StatusBadge status={take.status} />
        <span className="font-mono text-xs text-muted-foreground">{take.model}</span>
        {!isDone(take.status) && <span className="ml-auto tabular-nums text-muted-foreground">{formatDuration(now - started)}</span>}
      </div>

      {slow && !isDone(take.status) && <p className="text-sm text-amber-300">Still working, videos can take several minutes.</p>}
      {take.error && <p className="text-sm text-red-400">{take.error}</p>}

      {take.status === "completed" && take.resultUrl && (
        <>
          <video src={take.resultUrl} controls autoPlay muted loop playsInline className="w-full rounded-md bg-black" />
          <p className="text-sm text-muted-foreground">
            {tookText(take.submittedAt, take.completedAt)}
            {take.expiresAt && ` · ${formatExpiry(take.expiresAt, now)}`}
          </p>
        </>
      )}
    </div>
  );
}

/** The current time, updated every second while `running` is true. */
function useNow(running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);
  return now;
}
