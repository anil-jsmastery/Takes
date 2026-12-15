"use client";

import { useEffect, useRef, useState } from "react";
import { SignInButton, useAuth } from "@clerk/nextjs";
import { estimateTake } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { FormValues } from "@/lib/json-schema";
import { kindText } from "@/lib/kinds";
import type { ModelInfo, PriceSource } from "@/lib/model-types";
import { problemsOf } from "@/lib/needs";
import { chosenSize } from "@/lib/output-size";
import { usdFor } from "@/lib/price-math";

type Answer = { usd: number | null; source?: PriceSource; error?: string };

/** What is still missing, in words for the visitor, and maybe a button that fixes it. */
export type Problem = { text: string; action?: { label: string; run: () => void } };

type Props = {
  model: ModelInfo;
  body: FormValues;
  pending: boolean;
  /** Edit models say "Edit video" instead of "Generate". */
  edit?: boolean;
  /** The length of the edited video, for a price at once. Null when it isn't known. */
  sourceSeconds?: number | null;
  /** Runs on click. A problem is shown under the button; null opens the confirm dialog. It may switch the model first. */
  check: () => Problem | null;
  /** Rewrites a server message for the visitor. */
  wordError?: (error: string) => string;
  /** A hint under the button. A problem takes its place, so there is only ever one message. */
  note?: React.ReactNode;
  /** Called once per confirmed click, with that click's idempotency key. */
  onConfirm: (idempotencyKey: string) => void;
};

/** Generate when signed in, "Sign in to generate" when not. The server checks this again. */
export function GenerateButton(props: Props) {
  const { isLoaded, isSignedIn } = useAuth();
  if (isSignedIn || !isLoaded) return <PricedGenerateButton {...props} signedIn={isSignedIn === true} />;
  return (
    <div className="flex flex-col gap-2">
      {/* After signing in, Clerk comes back to this page, including ?take=<id>. */}
      <SignInButton>
        <Button>Sign in to generate</Button>
      </SignInButton>
      <Note>{props.note}</Note>
    </div>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => (children ? <p className="text-xs text-muted-foreground">{children}</p> : null);

const labelOf = (edit?: boolean) => (edit ? "Edit video" : "Generate");

/** Generate button with a live cost preview and a confirm dialog before anything is spent. */
function PricedGenerateButton({ model, body, pending, edit, sourceSeconds = null, check, wordError = (e) => e, note, onConfirm, signedIn }: Props & { signedIn: boolean }) {
  // The answers so far, by form. usd null without an error means the price is unknown.
  // Keeping them makes the price follow the duration slider back and forth without asking again.
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [open, setOpen] = useState(false);
  const [tries, setTries] = useState(0); // "Try again" in the dialog
  const [problem, setProblem] = useState<(Problem & { formKey: string }) | null>(null);
  const keyRef = useRef<string | null>(null);

  // Ask for the estimate 300 ms after the form stops changing, once the form is complete.
  const bodyJson = JSON.stringify(body);
  const formKey = `${model.slug} ${bodyJson}`;
  const complete = problemsOf(model, body).length === 0;
  const known = answers[formKey] !== undefined && answers[formKey].error === undefined;
  useEffect(() => {
    if (known || !complete || !signedIn) return;
    let current = true;
    const t = setTimeout(async () => {
      const result = await estimateTake(model.slug, JSON.parse(bodyJson) as FormValues).catch(() => ({ usd: null, error: "The price check didn't get through." }));
      if (current) setAnswers((prev) => ({ ...prev, [formKey]: result }));
    }, 300);
    return () => {
      current = false;
      clearTimeout(t);
    };
  }, [model.slug, bodyJson, formKey, known, complete, signedIn, tries]);

  // Never show an old price for changed settings: until the new answer arrives, there is none.
  // Meanwhile the model file's rates, when it has them, give the number at once. The dialog still waits for the answer.
  const price = answers[formKey];
  // An edit's price doesn't wait for the prompt, so it follows the output size from the start.
  const instant = !price && model.pricing && (edit || complete) ? usdFor(model.pricing, body, edit ? sourceSeconds : 0) : null;
  const exact = price && !price.error ? (price.usd === null ? "Price unknown" : `≈ $${price.usd.toFixed(2)} (${price.source})`) : null;
  const cost = exact ?? (instant ? `≈ $${instant.toFixed(2)}…` : "Price shown before you confirm");
  const summary = [
    `${model.label} · ${kindText(model.kind)}`,
    body.duration !== undefined && `${body.duration} s`,
    chosenSize(model, body),
  ]
    .filter(Boolean)
    .join(" · ");

  // A message belongs to the form it was about, so any change takes it away.
  const shown = problem?.formKey === formKey ? problem : null;

  function openConfirm() {
    if (!signedIn) return; // Clerk is still loading
    const found = check();
    setProblem(found && { ...found, formKey });
    if (found) return;
    keyRef.current = crypto.randomUUID(); // one key per click
    setOpen(true);
  }

  function tryAgain() {
    setAnswers((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== formKey)));
    setTries((n) => n + 1);
  }

  function confirm() {
    if (!keyRef.current) return; // already sent for this click
    const key = keyRef.current;
    keyRef.current = null;
    setOpen(false);
    onConfirm(key);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <Button onClick={openConfirm} disabled={pending} className="flex-1">
          {pending ? "Generating…" : labelOf(edit)}
        </Button>
        <span className="max-w-36 min-w-24 text-right text-sm tabular-nums text-muted-foreground">{cost}</span>
      </div>
      <div role="status" className="empty:hidden">
        {shown ? (
          <div className="flex flex-wrap items-center gap-2 text-sm text-amber-300">
            <span>{shown.text}</span>
            {shown.action && (
              <Button type="button" variant="outline" size="xs" onClick={shown.action.run}>
                {shown.action.label}
              </Button>
            )}
          </div>
        ) : (
          <Note>{note}</Note>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{edit ? "Edit this video?" : "Generate this video?"}</DialogTitle>
            <DialogDescription>{summary}</DialogDescription>
          </DialogHeader>
          <p role="status" className="text-sm">
            {price?.error ? <span className="text-amber-300">{wordError(price.error)}</span> : `Estimated cost: ${exact ?? "working it out…"}`}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            {price?.error ? (
              <Button onClick={tryAgain}>Try again</Button>
            ) : (
              // Nothing is sent before the final price, or "Price unknown", is on screen.
              <Button onClick={confirm} disabled={pending || !exact}>
                {labelOf(edit)}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
