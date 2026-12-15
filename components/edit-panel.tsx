"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createTake } from "@/app/actions";
import { GenerateButton } from "@/components/generate-button";
import { ModelPicker } from "@/components/model-picker";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { buildBody, initialValues } from "@/lib/json-schema";
import { videoFieldOf } from "@/lib/media";
import type { PricedModel } from "@/lib/model-types";
import type { TakeJson } from "@/lib/take-json";

type Props = { take: TakeJson; models: PricedModel[]; onCreated: (take: TakeJson) => void };

/** "Edit with a prompt": makes a new take that uses this take's video as its input. */
export function EditPanel({ take, models, onCreated }: Props) {
  const [slug, setSlug] = useState(models[0]?.slug); // cheapest first
  const [prompt, setPrompt] = useState("");
  const [pending, startTransition] = useTransition();

  const model = models.find((m) => m.slug === slug);
  const videoField = model && videoFieldOf(model.schema);
  if (!model || !videoField) {
    return (
      <section className="rounded-lg border border-dashed p-4">
        <h2 className="text-sm font-medium">Edit with a prompt</h2>
        <p className="mt-1 text-sm text-muted-foreground">Editing is coming soon.</p>
      </section>
    );
  }

  // The server finds the parent take from this URL, and refuses videos that weren't made here.
  const body = buildBody(model.schema, {
    ...initialValues(model.schema, model.cheap),
    prompt,
    [videoField]: videoField.endsWith("_urls") ? [take.resultUrl] : take.resultUrl,
  });

  function edit(idempotencyKey: string) {
    startTransition(async () => {
      const result = await createTake(model!.slug, body, idempotencyKey);
      if ("error" in result) toast.error(result.error);
      else onCreated(result.take);
    });
  }

  return (
    <section className="flex flex-col gap-4 rounded-lg border p-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="edit-prompt">Edit with a prompt</Label>
        <Textarea id="edit-prompt" rows={3} placeholder="Make it snow" value={prompt} onChange={(e) => setPrompt(e.target.value)} disabled={pending} />
      </div>
      <ModelPicker id="edit-model" label="Edit model" models={models} value={model.slug} onChange={setSlug} disabled={pending} />
      <GenerateButton model={model} body={body} pending={pending} label="Edit video" onConfirm={edit} />
    </section>
  );
}
