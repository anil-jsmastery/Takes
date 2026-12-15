"use client";

import { useEffect, useRef, useState } from "react";
import { SignInButton, useAuth } from "@clerk/nextjs";
import { estimateTake } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { FormValues } from "@/lib/json-schema";
import type { ModelInfo, PriceSource } from "@/lib/model-types";

type Props = {
  model: ModelInfo;
  body: FormValues;
  pending: boolean;
  label?: string;
  /** Called once per confirmed click, with that click's idempotency key. */
  onConfirm: (idempotencyKey: string) => void;
};

/** Generate when signed in, "Sign in to generate" when not. The server checks this again. */
export function GenerateButton(props: Props) {
  const { isLoaded, isSignedIn } = useAuth();
  if (isSignedIn) return <PricedGenerateButton {...props} />;
  if (!isLoaded) return <Button disabled>{props.label ?? "Generate"}</Button>;
  return (
    // After signing in, Clerk comes back to this page, including ?take=<id>.
    <SignInButton>
      <Button>Sign in to generate</Button>
    </SignInButton>
  );
}

/** Generate button with a live cost preview and a confirm dialog before anything is spent. */
function PricedGenerateButton({ model, body, pending, label = "Generate", onConfirm }: Props) {
  const [usd, setUsd] = useState<number | null | "loading">("loading");
  const [source, setSource] = useState<PriceSource | null>(null); // where the price came from
  const [problem, setProblem] = useState<string | null>(null); // why there is no price
  const [open, setOpen] = useState(false);
  const keyRef = useRef<string | null>(null);

  // Ask for the estimate 500 ms after the form stops changing.
  const bodyJson = JSON.stringify(body);
  useEffect(() => {
    let current = true;
    const t = setTimeout(async () => {
      setUsd("loading");
      const result = await estimateTake(model.slug, JSON.parse(bodyJson) as FormValues);
      if (!current) return;
      setUsd(result.usd);
      setSource(result.source ?? null);
      setProblem(result.error ?? null);
    }, 500);
    return () => {
      current = false;
      clearTimeout(t);
    };
  }, [model.slug, bodyJson]);

  const cost = usd === "loading" ? "Estimating…" : usd === null ? "No price yet" : `≈ $${usd.toFixed(2)} (${source})`;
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
        <Button onClick={openConfirm} disabled={pending || typeof usd !== "number"} className="flex-1">
          {pending ? "Submitting…" : label}
        </Button>
        <span className="min-w-24 text-right text-sm tabular-nums text-muted-foreground">{cost}</span>
      </div>
      {usd === null && problem && <p className="text-xs text-muted-foreground">{problem}</p>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make this video?</DialogTitle>
            <DialogDescription>Estimated cost: {summary}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirm} disabled={pending || typeof usd !== "number"}>
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
