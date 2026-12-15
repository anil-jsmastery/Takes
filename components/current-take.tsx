"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cancelTake } from "@/app/actions";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { formatDuration, formatExpiry, tookText } from "@/lib/format";
import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";

/** The take you just started: status, elapsed time, and the video when it's ready. */
export function CurrentTake({ take, slow }: { take: TakeJson; slow: boolean }) {
  const now = useNow(!isDone(take.status));
  const started = new Date(take.submittedAt ?? take.createdAt).getTime();
  const expired = formatExpiry(take.expiresAt, now) === "Expired";
  const [canceling, setCanceling] = useState(false);

  // Tell the user once when the take ends badly.
  const bad = ["failed", "nsfw", "error"].includes(take.status);
  useEffect(() => {
    if (bad) toast.error(take.error ?? "The take failed.");
  }, [bad, take.error]);

  async function cancel() {
    setCanceling(true);
    const result = await cancelTake(take.id);
    setCanceling(false);
    if ("error" in result) toast.error(result.error);
    else toast.success("Cancel requested. The status will update in a moment.");
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <StatusBadge status={take.status} />
        <span className="font-mono text-xs text-muted-foreground">{take.model}</span>
        {!isDone(take.status) && <span className="ml-auto tabular-nums text-muted-foreground">{formatDuration(now - started)}</span>}
        {take.status === "queued" && (
          <Button variant="outline" size="xs" onClick={cancel} disabled={canceling}>
            Cancel
          </Button>
        )}
      </div>

      {slow && !isDone(take.status) && <p className="text-sm text-amber-300">Still working, videos can take several minutes.</p>}
      {take.error && <p className="text-sm text-red-400">{take.error}</p>}

      {expired && <p className="text-sm text-muted-foreground">This video has expired. Higgsfield keeps videos for about 7 days.</p>}
      {take.status === "completed" && take.resultUrl && !expired && (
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
