"use client";

import { useRef, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { TakeDialog } from "@/components/take-dialog";
import { Badge } from "@/components/ui/badge";
import { useNow } from "@/hooks/use-now";
import { useTakePoll } from "@/hooks/use-take-poll";
import { formatExpiry, tookText } from "@/lib/format";
import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";
import { cn } from "@/lib/utils";

export const SOURCE_STYLES: Record<string, string> = {
  api: "bg-indigo-500/20 text-indigo-300",
  mcp: "bg-orange-500/20 text-orange-300",
  cli: "bg-teal-500/20 text-teal-300",
};

/** One take in the gallery. Unfinished takes keep polling on their own. */
export function TakeCard({ initial, modelName }: { initial: TakeJson; modelName: string }) {
  const { take } = useTakePoll(initial);
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const now = useNow(true, 60_000);
  if (!take) return null;

  const expiry = formatExpiry(take.expiresAt, now);
  const expired = expiry === "Expired";
  const hasVideo = take.status === "completed" && take.resultUrl && !expired;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={() => videoRef.current?.play().catch(() => {})}
        onMouseLeave={() => {
          if (!videoRef.current) return;
          videoRef.current.pause();
          videoRef.current.currentTime = 0;
        }}
        className="flex flex-col overflow-hidden rounded-lg border bg-card text-left transition hover:border-foreground/30"
      >
        <div className={cn("relative aspect-video bg-muted", expired && "opacity-40 grayscale")}>
          {hasVideo ? (
            <video ref={videoRef} src={take.resultUrl!} muted loop playsInline preload="metadata" className="size-full object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center p-3 text-center text-xs text-muted-foreground">
              {expired ? "Expired" : isDone(take.status) ? "No video" : "Working…"}
            </div>
          )}
          <MediaThumbs take={take} />
        </div>

        <div className="flex flex-col gap-2 p-3">
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge status={take.status} />
            <Badge className={cn("border-0 uppercase", SOURCE_STYLES[take.source])}>{take.source}</Badge>
            <Badge variant="outline">{take.kind}</Badge>
          </div>
          {take.prompt && <p className="line-clamp-2 text-sm">{take.prompt}</p>}
          <p className="text-xs text-muted-foreground">
            {[modelName, tookText(take.submittedAt, take.completedAt), expiry].filter(Boolean).join(" · ")}
          </p>
          {["failed", "nsfw", "error"].includes(take.status) && (
            <p className="text-xs text-red-400">
              {take.error ?? "Failed."}
              {take.status === "nsfw" && !take.error?.includes("Not charged") && " Blocked by moderation, not charged."}
            </p>
          )}
        </div>
      </button>
      <TakeDialog take={take} open={open} onOpenChange={setOpen} />
    </>
  );
}

/** Small thumbnails of the media a take used as input (images and videos). */
function MediaThumbs({ take }: { take: TakeJson }) {
  const urls = Object.entries(take.input ?? {})
    .filter(([k]) => /_urls?$/.test(k))
    .flatMap(([, v]) => (Array.isArray(v) ? v : [v]))
    .filter((v): v is string => typeof v === "string");
  if (!urls.length) return null;
  return (
    <div className="absolute bottom-1.5 left-1.5 flex gap-1">
      {urls.slice(0, 4).map((u) =>
        /\.(mp4|mov|webm)(\?|$)/i.test(u) ? (
          <video key={u} src={u} muted preload="metadata" className="size-9 rounded border border-white/40 object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- remote thumbnails from any host
          <img key={u} src={u} alt="input" className="size-9 rounded border border-white/40 object-cover" />
        ),
      )}
    </div>
  );
}
