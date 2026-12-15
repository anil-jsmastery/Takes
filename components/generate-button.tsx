"use client";

import { useEffect, useRef, useState } from "react";
import { SignInButton, useAuth } from "@clerk/nextjs";
import { estimateTake } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { FormValues } from "@/lib/json-schema";
import type { ModelInfo, PriceSource } from "@/lib/model-types";
import { usdFor } from "@/lib/price-math";

type Answer = { usd: number | null; source?: PriceSource; error?: string };

type Props = {
  model: ModelInfo;
  body: FormValues;
  pending: boolean;
  /** Edit models say "Edit video" instead of "Generate". */
  edit?: boolean;
  /** Why this can't be sent yet, e.g. no finished video to edit. Shown instead of a price. */
  blockedReason?: string;
  /** Called once per confirmed click, with that click's idempotency key. */
  onConfirm: (idempotencyKey: string) => void;
};

/** Generate when signed in, "Sign in to generate" when not. The server checks this again. */
export function GenerateButton(props: Props) {
  const { isLoaded, isSignedIn } = useAuth();
  if (isSignedIn && !props.blockedReason) return <PricedGenerateButton {...props} />;
  if (isSignedIn || !isLoaded) {
    return (
      <div className="flex flex-col gap-2">
        <Button disabled>{labelOf(props.edit)}</Button>
        {isSignedIn && <p className="text-xs text-muted-foreground">{props.blockedReason}</p>}
      </div>
    );
  }
  return (
    // After signing in, Clerk comes back to this page, including ?take=<id>.
    <SignInButton>
      <Button>Sign in to generate</Button>
    </SignInButton>
  );
}

const labelOf = (edit?: boolean) => (edit ? "Edit video" : "Generate");

/** Generate button with a live cost preview and a confirm dialog before anything is spent. */
function PricedGenerateButton({ model, body, pending, edit, onConfirm }: Props) {
  // The answers so far, by form. usd null without an error means the price is unknown.
  // Keeping them makes the price follow the duration slider back and forth without asking again.
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [open, setOpen] = useState(false);
  const keyRef = useRef<string | null>(null);

  // Ask for the estimate 300 ms after the form stops changing.
  const bodyJson = JSON.stringify(body);
  const formKey = `${model.slug} ${bodyJson}`;
  const known = answers[formKey] !== undefined && answers[formKey].error === undefined;
  useEffect(() => {
    if (known) return;
    let current = true;
    const t = setTimeout(async () => {
      const result = await estimateTake(model.slug, JSON.parse(bodyJson) as FormValues);
      if (current) setAnswers((prev) => ({ ...prev, [formKey]: result }));
    }, 300);
    return () => {
      current = false;
      clearTimeout(t);
    };
  }, [model.slug, bodyJson, formKey, known]);

  // Never show an old price for changed settings: until the new answer arrives, there is none.
  // Meanwhile the model file's rates, when it has them, give the number at once. Generate still waits for the answer.
  const price = answers[formKey];
  const instant = !price && model.pricing && !edit ? usdFor(model.pricing, body, 0) : null;
  const cost = !price ? (instant ? `≈ $${instant.toFixed(2)}…` : "Estimating…") : price.error ? "No price yet" : price.usd === null ? "Price unknown" : `≈ $${price.usd.toFixed(2)} (${price.source})`;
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
          {pending ? "Submitting…" : labelOf(edit)}
        </Button>
        <span className="min-w-24 text-right text-sm tabular-nums text-muted-foreground">{cost}</span>
      </div>
      {price?.error && <p className="text-xs text-muted-foreground">{price.error}</p>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{edit ? "Edit this video?" : "Generate this video?"}</DialogTitle>
            <DialogDescription>Estimated cost: {summary}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirm} disabled={blocked}>
              {labelOf(edit)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
