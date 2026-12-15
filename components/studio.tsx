"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createTake } from "@/app/actions";
import { CurrentTake } from "@/components/current-take";
import { ModelForm } from "@/components/model-form";
import { GenerateButton } from "@/components/generate-button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTakePoll } from "@/hooks/use-take-poll";
import { onFill } from "@/lib/form-bridge";
import { buildBody, initialValues, type FormValues } from "@/lib/json-schema";
import { isDone } from "@/lib/status";
import type { ModelInfo } from "@/lib/model-types";
import type { TakeJson } from "@/lib/take-json";

const DEFAULT_MODEL = "minimax-h3-lite-t2v"; // the cheapest model

type Props = { models: ModelInfo[]; initialTake: TakeJson | null };

/** The "New take" panel: model menu, generated form, Generate button and the current take. */
export function Studio({ models, initialTake }: Props) {
  const startModel = models.find((m) => m.path === initialTake?.model) ?? models.find((m) => m.slug === DEFAULT_MODEL) ?? models[0];
  const [slug, setSlug] = useState(startModel?.slug);
  const [values, setValues] = useState<FormValues>(() => (startModel ? initialValues(startModel.schema, startModel.cheap) : {}));
  const [pending, startTransition] = useTransition();
  const { take, slow, setTake } = useTakePoll(initialTake);
  const router = useRouter();

  // When the current take finishes, refresh the gallery so it shows the result.
  const takeDone = take ? isDone(take.status) : true;
  const wasRunning = useRef(!takeDone);
  useEffect(() => {
    if (takeDone && wasRunning.current) router.refresh();
    wasRunning.current = !takeDone;
  }, [takeDone, router]);

  // "Reuse settings" from a gallery card: switch to that model and copy its input.
  useEffect(
    () =>
      onFill((req) => {
        if (req.type !== "reuse") return;
        const m = models.find((x) => x.path === req.modelPath);
        if (!m) return toast.error(`No model file for ${req.modelPath}. Add it with /add-model.`);
        setSlug(m.slug);
        setValues(req.values);
        toast.success(`Settings copied from the take (${m.label})`);
      }),
    [models],
  );

  const model = models.find((m) => m.slug === slug);
  if (!model) return <p className="text-sm text-muted-foreground">No models yet. Run /add-model in Claude Code.</p>;

  function chooseModel(next: string) {
    const m = models.find((x) => x.slug === next);
    if (!m) return;
    const fresh = initialValues(m.schema, m.cheap);
    // Keep the prompt when switching models, if the new model has one.
    if (m.schema.properties?.prompt && typeof values.prompt === "string") fresh.prompt = values.prompt;
    setSlug(next);
    setValues(fresh);
  }

  const body = buildBody(model.schema, values);

  function generate(idempotencyKey: string) {
    startTransition(async () => {
      const result = await createTake(model!.slug, body, idempotencyKey);
      if ("error" in result) {
        toast.error(result.error);
        return;
      }
      setTake(result.take);
      // Keep the take id in the URL, so a reload keeps polling it.
      window.history.replaceState(null, "", `?take=${result.take.id}`);
      router.refresh(); // show the new take in the gallery
    });
  }

  // Group the menu by kind: text-to-video, image-to-video, ...
  const kinds = [...new Set(models.map((m) => m.kind))];
  const items = Object.fromEntries(models.map((m) => [m.slug, `${m.label} · ${m.kind}`]));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="model">Model</Label>
        <Select items={items} value={slug} onValueChange={(v) => v && chooseModel(v)} disabled={pending}>
          <SelectTrigger id="model" className="w-full">
            <SelectValue placeholder="Choose a model" />
          </SelectTrigger>
          <SelectContent>
            {kinds.map((kind) => (
              <SelectGroup key={kind}>
                <SelectLabel>{kind}</SelectLabel>
                {models
                  .filter((m) => m.kind === kind)
                  .map((m) => (
                    <SelectItem key={m.slug} value={m.slug}>
                      {m.label} · {m.kind}
                    </SelectItem>
                  ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
        <p className="font-mono text-xs text-muted-foreground">{model.path}</p>
      </div>

      <ModelForm key={model.slug} model={model} values={values} onChange={setValues} disabled={pending} />

      <GenerateButton model={model} body={body} pending={pending} onConfirm={generate} />

      {take && <CurrentTake take={take} slow={slow} />}
    </div>
  );
}
