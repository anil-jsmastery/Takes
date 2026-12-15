"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createTake } from "@/app/actions";
import { CurrentTake } from "@/components/current-take";
import { EditPanel } from "@/components/edit-panel";
import { GenerateButton } from "@/components/generate-button";
import { MediaPicker } from "@/components/media-picker";
import { ModelForm } from "@/components/model-form";
import { ModelPicker } from "@/components/model-picker";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VersionsStrip } from "@/components/versions-strip";
import { ESTIMATE_PLACEHOLDER, usePendingFiles } from "@/hooks/use-pending-files";
import { useTakePoll } from "@/hooks/use-take-poll";
import { formatExpiry } from "@/lib/format";
import { buildBody, initialValues, isMediaField, requiredFields, type FormValues } from "@/lib/json-schema";
import { mapPending } from "@/lib/media";
import type { PricedModel } from "@/lib/model-types";
import type { TakeJson } from "@/lib/take-json";

type Props = {
  models: PricedModel[]; // cheapest first
  editModels: PricedModel[]; // cheapest first
  initialVersions: TakeJson[]; // the take in ?take=<id> with its original and edits
  initialTakeId: string | null;
};

/** The landing page's generator: form on top, then the result, its versions and the edit box. */
export function Generator({ models, editModels, initialVersions, initialTakeId }: Props) {
  const start = models.find((m) => m.kind === "text-to-video" && m.usdFrom !== null) ?? models[0];
  const [slug, setSlug] = useState(start?.slug);
  const [values, setValues] = useState<FormValues>(() => (start ? initialValues(start.schema, start.cheap) : {}));
  const [pending, startTransition] = useTransition();
  const { files, addFile, uploadPending } = usePendingFiles();

  const [saved, setSaved] = useState(initialVersions);
  const [selectedId, setSelectedId] = useState(initialTakeId);
  const { take, slow } = useTakePoll(saved.find((v) => v.id === selectedId) ?? null);
  // The polled take is newer than its saved copy.
  const versions = saved.map((v) => (v.id === take?.id ? take : v));

  const model = models.find((m) => m.slug === slug);
  if (!model) return <p className="text-sm text-muted-foreground">No models yet. Add one to models/.</p>;

  /** Shows one take and puts its id in the URL, so a reload comes back to it. */
  function show(id: string, nextVersions: TakeJson[]) {
    setSaved(nextVersions);
    setSelectedId(id);
    window.history.replaceState(null, "", `?take=${id}`);
  }

  function chooseModel(next: string) {
    const m = models.find((x) => x.slug === next);
    if (!m) return;
    setSlug(next);
    setValues({ ...initialValues(m.schema, m.cheap), prompt: values.prompt }); // keep the prompt
  }

  const body = buildBody(model.schema, values);
  const setField = (name: string, value: unknown) => setValues((prev) => ({ ...prev, [name]: value }));

  // Needed media (such as a first frame) sits next to the prompt; everything else is under "More settings".
  const { always, either } = requiredFields(model.schema);
  const otherFields = Object.keys(model.schema.properties ?? {}).filter((n) => n !== "prompt");
  const mainFields = otherFields.filter((n) => isMediaField(n) && (always.has(n) || either.has(n)));
  const moreFields = otherFields.filter((n) => !mainFields.includes(n));

  const fields = (only: string[]) => (
    <ModelForm
      key={model.slug}
      model={model}
      values={values}
      onChange={setValues}
      disabled={pending}
      only={only}
      jsonEditor={false}
      renderMedia={(name, prop) => (
        <MediaPicker
          name={name}
          prop={prop}
          value={values[name]}
          onChange={(v) => setField(name, v)}
          addFile={addFile}
          pendingFiles={files}
          finishedTakes={[]}
          disabled={pending}
        />
      )}
    />
  );

  function generate(idempotencyKey: string) {
    startTransition(async () => {
      const finalBody = await uploadPending(body);
      if (!finalBody) return;
      setValues((prev) => ({ ...prev, ...finalBody })); // keep the uploaded URLs, so a second try doesn't upload again
      const result = await createTake(model!.slug, finalBody, idempotencyKey);
      if ("error" in result) toast.error(result.error);
      else show(result.take.id, [result.take]);
    });
  }

  const canEdit = take?.status === "completed" && take.resultUrl && formatExpiry(take.expiresAt) !== "Expired";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5 rounded-xl border bg-card p-5">
        <ModelPicker id="model" label="Model" models={models} value={model.slug} onChange={chooseModel} showKind disabled={pending} />
        <div className="flex flex-col gap-2">
          <Label htmlFor="prompt">Prompt</Label>
          <Textarea
            id="prompt"
            rows={4}
            placeholder="A paper boat sailing down a rainy street, cinematic"
            value={String(values.prompt ?? "")}
            maxLength={model.schema.properties?.prompt?.maxLength}
            onChange={(e) => setField("prompt", e.target.value)}
            disabled={pending}
          />
        </div>
        {mainFields.length > 0 && fields(mainFields)}
        {moreFields.length > 0 && (
          <details className="rounded-md border px-3 py-2">
            <summary className="cursor-pointer text-sm text-muted-foreground">More settings</summary>
            <div className="pt-4 pb-2">{fields(moreFields)}</div>
          </details>
        )}
        <GenerateButton model={model} body={mapPending(body, () => ESTIMATE_PLACEHOLDER)} pending={pending} onConfirm={generate} />
      </div>

      {take && (
        <div className="flex flex-col gap-4">
          <CurrentTake key={take.id} take={take} slow={slow} />
          <VersionsStrip versions={versions} selectedId={take.id} onSelect={(id) => show(id, versions)} />
          {canEdit && <EditPanel key={`edit-${take.id}`} take={take} models={editModels} onCreated={(edit) => show(edit.id, [...versions, edit])} />}
        </div>
      )}
    </div>
  );
}
