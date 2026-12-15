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
  // The last answer, and the form it was for. usd null without an error means the price is unknown.
  const [answer, setAnswer] = useState<{ for: string; usd: number | null; source?: PriceSource; error?: string } | null>(null);
  const [open, setOpen] = useState(false);
  const keyRef = useRef<string | null>(null);

  // Ask for the estimate 500 ms after the form stops changing.
  const bodyJson = JSON.stringify(body);
  const formKey = `${model.slug} ${bodyJson}`;
  useEffect(() => {
    let current = true;
    const t = setTimeout(async () => {
      const result = await estimateTake(model.slug, JSON.parse(bodyJson) as FormValues);
      if (current) setAnswer({ for: formKey, ...result });
    }, 500);
    return () => {
      current = false;
      clearTimeout(t);
    };
  }, [model.slug, bodyJson, formKey]);

  // Never show an old price for changed settings: until the new answer arrives, there is none.
  const price = answer?.for === formKey ? answer : null;
  const cost = !price ? "Estimating…" : price.error ? "No price yet" : price.usd === null ? "Price unknown" : `≈ $${price.usd.toFixed(2)} (${price.source})`;
  const summary = [
    model.label,
    body.duration !== undefined && `${body.duration} s`,
    body.resolution !== undefined && String(body.resolution),
    cost,
  ]
    .filter(Boolean)
    .join(" · ");

  // An unknown price is allowed; a problem with the input is not.
  const blocked = pending || !price || price.error !== undefined;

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
        <Button onClick={openConfirm} disabled={blocked} className="flex-1">
          {pending ? "Submitting…" : label}
        </Button>
        <span className="min-w-24 text-right text-sm tabular-nums text-muted-foreground">{cost}</span>
      </div>
      {price?.error && <p className="text-xs text-muted-foreground">{price.error}</p>}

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
            <Button onClick={confirm} disabled={blocked}>
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
