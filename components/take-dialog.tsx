"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteTake } from "@/app/actions";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { requestFill } from "@/lib/form-bridge";
import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";

// No sign-in, so deleting is only offered when the app runs locally (the server checks this too).
const CAN_DELETE = process.env.NODE_ENV === "development";

type Props = { take: TakeJson; open: boolean; onOpenChange: (open: boolean) => void };

/** Everything about one take, plus Reuse / Use as input / Delete. */
export function TakeDialog({ take, open, onOpenChange }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  const times: [string, string | null][] = [
    ["Created", take.createdAt],
    ["Submitted", take.submittedAt],
    ["Completed", take.completedAt],
    ["Last checked", take.checkedAt],
    ["Expires", take.expiresAt],
  ];

  function reuse() {
    requestFill({ type: "reuse", modelPath: take.model, values: take.input });
    onOpenChange(false);
  }

  function useAsInput() {
    if (!take.resultUrl) return;
    requestFill({ type: "media", url: take.resultUrl, media: "video" });
    onOpenChange(false);
  }

  function remove() {
    startTransition(async () => {
      const result = await deleteTake(take.id);
      if ("error" in result) {
        toast.error(result.error);
        setConfirming(false);
        return;
      }
      toast.success("Take deleted");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={(o) => (setConfirming(false), onOpenChange(o))}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Take <StatusBadge status={take.status} />
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">{take.model}</DialogDescription>
        </DialogHeader>

        {take.status === "completed" && take.resultUrl && (
          <video src={take.resultUrl} controls playsInline className="w-full rounded-md bg-black" />
        )}

        <section className="flex flex-col gap-3 text-sm">
          {take.prompt && <p className="whitespace-pre-wrap">{take.prompt}</p>}
          {take.error && <p className="text-red-400">{take.error}</p>}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
            <dt className="text-muted-foreground">Request ID</dt>
            <dd className="font-mono break-all">{take.requestId ?? "—"}</dd>
            <dt className="text-muted-foreground">Source</dt>
            <dd className="uppercase">{take.source}</dd>
            <dt className="text-muted-foreground">Estimate</dt>
            <dd>{take.estimatedUsd ? `$${Number(take.estimatedUsd).toFixed(2)}` : "—"}</dd>
            {times.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value ? new Date(value).toLocaleString() : "—"}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Input JSON (exactly what was sent)</p>
            <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(take.input, null, 2)}</pre>
          </div>
        </section>

        <DialogFooter className="flex-wrap gap-2 sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={reuse}>
              Reuse settings
            </Button>
            {take.resultUrl && (
              <>
                <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(take.resultUrl!).then(() => toast.success("Video URL copied"))}>
                  Copy video URL
                </Button>
                <Button variant="outline" size="sm" render={<a href={take.resultUrl} target="_blank" rel="noreferrer" />}>
                  Open on Higgsfield&apos;s CDN
                </Button>
              </>
            )}
            {take.status === "completed" && take.resultUrl && (
              <Button variant="outline" size="sm" onClick={useAsInput}>
                Extend / Use as input
              </Button>
            )}
          </div>
          {confirming ? (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={pending}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={remove} disabled={pending}>
                {pending ? "Deleting…" : "Yes, delete"}
              </Button>
            </div>
          ) : !CAN_DELETE ? null : (
            <Button variant="destructive" size="sm" onClick={() => setConfirming(true)} disabled={!isDone(take.status) && take.source === "api"}>
              Delete
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
