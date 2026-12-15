"use client";

import { useEffect, useRef, useState } from "react";
import { estimateTake } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { FormValues } from "@/lib/json-schema";
import type { ModelInfo } from "@/lib/model-types";

type Props = {
  model: ModelInfo;
  body: FormValues;
  pending: boolean;
  /** Called once per confirmed click, with that click's idempotency key. */
  onConfirm: (idempotencyKey: string) => void;
};

/** Generate button with a live cost preview and a confirm dialog before anything is spent. */
export function GenerateButton({ model, body, pending, onConfirm }: Props) {
  const [usd, setUsd] = useState<number | null | "loading">("loading");
  const [open, setOpen] = useState(false);
  const keyRef = useRef<string | null>(null);

  // Ask for the estimate 500 ms after the form stops changing.
  const bodyJson = JSON.stringify(body);
  useEffect(() => {
    let current = true;
    const t = setTimeout(async () => {
      setUsd("loading");
      const result = await estimateTake(model.slug, JSON.parse(bodyJson) as FormValues);
      if (current) setUsd(result.usd);
    }, 500);
    return () => {
      current = false;
      clearTimeout(t);
    };
  }, [model.slug, bodyJson]);

  const cost = usd === "loading" ? "Estimating…" : usd === null ? "Cost unknown" : `≈ $${usd.toFixed(2)}`;
  const summary = [
    model.label,
    body.duration !== undefined && `${body.duration} s`,
    body.resolution !== undefined && String(body.resolution),
    cost,
  ]
    .filter(Boolean)
    .join(" · ");

  function openConfirm() {
    keyRef.current = crypto.randomUUID(); // one key per click
    setOpen(true);
  }

  function confirm() {
    if (!keyRef.current) return; // already sent for this click
    const key = keyRef.current;
    keyRef.current = null;
    setOpen(false);
    onConfirm(key);
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Button onClick={openConfirm} disabled={pending} className="flex-1">
          {pending ? "Submitting…" : "Generate"}
        </Button>
        <span className="min-w-24 text-right text-sm tabular-nums text-muted-foreground">{cost}</span>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate this take?</DialogTitle>
            <DialogDescription>Generate with {summary}?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirm} disabled={pending}>
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
