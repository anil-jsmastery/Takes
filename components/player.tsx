"use client";

import { useState } from "react";
import { CancelButton } from "@/components/cancel-button";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { useVideoShape } from "@/hooks/use-video-shape";
import { fitStyle } from "@/lib/aspect";
import { hasVideo } from "@/lib/edit-source";
import { formatDuration, formatExpiry, tookText } from "@/lib/format";
import { errorText } from "@/lib/labels";
import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";

type Props = {
  take: TakeJson | null;
  slow: boolean;
  /** Generate was confirmed, and the submit is still on its way. */
  submitting: boolean;
  /** The expected shape (width / height), until the video itself is loaded. Null when nobody knows. */
  ratio: number | null;
  /** A button under the error of a failed take. */
  retry?: { label: string; run: () => void };
};

const AREA = "relative mx-auto flex flex-col items-center justify-center gap-3 overflow-hidden rounded-lg p-4 text-center text-sm";

/** The top of the generator: a placeholder, the progress, the finished video, or what went wrong. */
export function Player({ take, slow, submitting, ratio, retry }: Props) {
  const wide = fitStyle(16 / 9); // for text, when there is no video
  if (submitting) return <Working key="submitting" status="submitting" ratio={ratio} />;
  if (!take) return <div style={wide} className={`${AREA} border border-dashed text-muted-foreground`}>Your video will appear here</div>;
  if (!isDone(take.status)) {
    return (
      <Working status={take.status} ratio={ratio} since={new Date(take.submittedAt ?? take.createdAt).getTime()} slow={slow}>
        {take.status === "queued" && <CancelButton takeId={take.id} />}
      </Working>
    );
  }
  if (hasVideo(take)) {
    const facts = [tookText(take.submittedAt, take.completedAt), formatExpiry(take.expiresAt)].filter(Boolean);
    return (
      <div className="flex flex-col gap-2">
        {/* The key makes the browser load the new file when another version is picked. */}
        <FinishedVideo key={take.id} src={take.resultUrl} ratio={ratio} />
        {facts.length > 0 && <p className="text-sm text-muted-foreground">{facts.join(" · ")}</p>}
      </div>
    );
  }
  return (
    <div style={wide} className={`${AREA} border`} role="status">
      {take.status === "completed" ? (
        <p className="text-muted-foreground">
          {take.resultUrl ? "This video has expired. Higgsfield keeps videos for about 7 days." : "This take finished without a video."}
        </p>
      ) : (
        <>
          <StatusBadge status={take.status} />
          {take.status !== "canceled" && <p className="max-h-full overflow-y-auto text-red-400">{take.error ? errorText(take.error) : "No video was made."}</p>}
          {retry && (
            <Button type="button" variant="outline" size="sm" onClick={retry.run}>
              {retry.label}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

/** The box has the video's own shape, so there are no black bars. */
function FinishedVideo({ src, ratio: expected }: { src: string; ratio: number | null }) {
  const { ratio, measure } = useVideoShape(expected);
  return (
    <video
      ref={measure}
      onLoadedMetadata={(e) => measure(e.currentTarget)}
      src={src}
      controls
      autoPlay
      muted
      loop
      playsInline
      style={fitStyle(ratio)}
      className="mx-auto rounded-lg bg-black object-contain"
    />
  );
}

type WorkingProps = { status: string; ratio: number | null; since?: number; slow?: boolean; children?: React.ReactNode };

function Working({ status, ratio, since, slow, children }: WorkingProps) {
  const now = useNow();
  const [shownAt] = useState(now); // stands in for `since` while submitting
  return (
    <div style={fitStyle(ratio ?? 16 / 9)} className={`${AREA} bg-muted/50`}>
      <div aria-hidden className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-foreground/10 to-transparent motion-reduce:hidden" />
      <div role="status">
        <StatusBadge status={status} />
      </div>
      {/* The server's clock is a moment behind the browser's, so the first text may differ. */}
      <span className="text-2xl tabular-nums" suppressHydrationWarning>
        {formatDuration(now - (since ?? shownAt))}
      </span>
      {slow && <p className="text-amber-300">Still working, videos can take several minutes.</p>}
      {children && <div className="relative">{children}</div>}
    </div>
  );
}
