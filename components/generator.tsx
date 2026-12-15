"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { createTake } from "@/app/actions";
import { EditChip } from "@/components/edit-chip";
import { GenerateButton } from "@/components/generate-button";
import { MediaPicker } from "@/components/media-picker";
import { ModelForm } from "@/components/model-form";
import { ModelPicker } from "@/components/model-picker";
import { Player } from "@/components/player";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VersionsStrip } from "@/components/versions-strip";
import { VIDEO_ON_TOP, VideoOnTop } from "@/components/video-on-top";
import { ESTIMATE_PLACEHOLDER, usePendingFiles } from "@/hooks/use-pending-files";
import { useTakePoll } from "@/hooks/use-take-poll";
import { hasVideo } from "@/lib/edit-source";
import { generatorFields } from "@/lib/form-fields";
import { buildBody, initialValues, type FormValues } from "@/lib/json-schema";
import { DEFAULT_MODEL } from "@/lib/kinds";
import { isVideoField, mapPending, videoFieldOf } from "@/lib/media";
import type { PricedModel } from "@/lib/model-types";
import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";

type Props = {
  models: PricedModel[]; // "Create" models, in menu order
  editModels: PricedModel[]; // "Edit this video" models, in menu order
  initialVersions: TakeJson[]; // the take in ?take=<id> with its original and edits
  initialTakeId: string | null;
};

/** The landing page's one panel: the video and its versions on top, and one form that makes or edits it. */
export function Generator({ models, editModels, initialVersions, initialTakeId }: Props) {
  const start = models.find((m) => m.slug === DEFAULT_MODEL) ?? models[0];
  const [slug, setSlug] = useState(start?.slug);
  const [createSlug, setCreateSlug] = useState(start?.slug); // the Create model to go back to after editing
  const [settings, setSettings] = useState<Record<string, FormValues>>({}); // what was changed, per model
  const [createPrompt, setCreatePrompt] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [pending, startTransition] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);
  const { files, addFile, uploadPending } = usePendingFiles();

  const [saved, setSaved] = useState(initialVersions);
  const [selectedId, setSelectedId] = useState(initialTakeId);
  const { take, slow } = useTakePoll(saved.find((v) => v.id === selectedId) ?? null);
  // The polled take is newer than its saved copy.
  const versions = saved.map((v) => (v.id === take?.id ? take : v));

  // An edit that finished is done with its prompt. One that failed keeps it, for another try.
  const [sentEditId, setSentEditId] = useState<string | null>(null);
  if (sentEditId && take?.id === sentEditId && take.status === "completed") {
    setSentEditId(null);
    if (editPrompt.trim() === take.prompt?.trim()) setEditPrompt("");
  }

  const model = [...models, ...editModels].find((m) => m.slug === slug);
  if (!model) return <p className="text-sm text-muted-foreground">No models yet. Add one to models/.</p>;

  const editing = editModels.includes(model);
  const source = hasVideo(take) ? take : null; // the finished video on top: what an edit applies to
  const videoField = editing ? videoFieldOf(model.schema) : undefined;
  const prompt = editing ? editPrompt : createPrompt;
  const setPrompt = editing ? setEditPrompt : setCreatePrompt;

  const values: FormValues = { ...(settings[model.slug] ?? initialValues(model.schema, model.cheap)), prompt };
  // Every video input is the video on top: always for an edit, and when switched on for other models.
  // The server finds the take from this URL, and refuses videos that weren't made here.
  const videoFields = Object.entries(model.schema.properties ?? {}).flatMap(([name, prop]) => (isVideoField(name, prop) ? [name] : []));
  const filled: FormValues = { ...values };
  for (const name of videoFields) {
    const url = name === videoField || (!editing && values[name] === VIDEO_ON_TOP) ? source?.resultUrl : undefined;
    filled[name] = url && name.endsWith("_urls") ? [url] : url;
  }
  const withoutVideos = (v: FormValues) => Object.fromEntries(Object.entries(v).filter(([name]) => !videoFields.includes(name)));
  const body = buildBody(model.schema, filled);

  const changeSettings = (change: FormValues) =>
    setSettings((prev) => ({ ...prev, [model.slug]: { ...(prev[model.slug] ?? initialValues(model.schema, model.cheap)), ...change } }));

  /** Shows one take and puts its id in the URL, so a reload comes back to it. */
  function show(id: string, nextVersions: TakeJson[]) {
    setSaved(nextVersions);
    setSelectedId(id);
    window.history.replaceState(null, "", `?take=${id}`);
  }

  function chooseModel(next: string) {
    setSlug(next);
    if (models.some((m) => m.slug === next)) setCreateSlug(next);
  }

  function startNew() {
    setSaved([]);
    setSelectedId(null);
    setSlug(createSlug);
    setEditPrompt("");
    window.history.replaceState(null, "", window.location.pathname);
  }

  function submit(idempotencyKey: string) {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); // the progress shows up there
    startTransition(async () => {
      const finalBody = await uploadPending(body);
      if (!finalBody) return;
      // Keep the uploaded URLs, so a second try doesn't upload again. Video fields keep following the video on top.
      changeSettings(withoutVideos(finalBody));
      const result = await createTake(model!.slug, finalBody, idempotencyKey);
      if ("error" in result) return void toast.error(result.error);
      if (editing) setSentEditId(result.take.id);
      show(result.take.id, result.take.parentId ? [...versions, result.take] : [result.take]);
    });
  }

  // Needed media (such as a first frame) sits next to the prompt; everything else is under "More settings".
  const { main: mainFields, more: moreFields } = generatorFields(model, filled);

  const fields = (only: string[]) => (
    <ModelForm
      key={model.slug}
      model={model}
      values={filled}
      onChange={(next) => changeSettings(withoutVideos(next))}
      disabled={pending}
      only={only}
      jsonEditor={false}
      renderMedia={(name, prop) =>
        videoFields.includes(name) ? (
          <VideoOnTop
            name={name}
            on={values[name] === VIDEO_ON_TOP}
            onChange={(on) => changeSettings({ [name]: on ? VIDEO_ON_TOP : undefined })}
            source={source}
            disabled={pending}
          />
        ) : (
          <MediaPicker
            name={name}
            prop={prop}
            value={values[name]}
            onChange={(v) => changeSettings({ [name]: v })}
            addFile={addFile}
            pendingFiles={files}
            finishedTakes={[]}
            disabled={pending}
          />
        )
      }
    />
  );

  const blockedReason =
    !editing || source
      ? undefined
      : take && !isDone(take.status)
        ? "You can edit this video when it's finished."
        : "There is no finished video on top to edit. Pick another version, or choose a Create model.";

  return (
    <div className="flex flex-col gap-5 rounded-xl border bg-card p-4 sm:p-5">
      <div ref={topRef} className="flex scroll-mt-4 flex-col gap-3">
        <Player take={take} slow={slow} submitting={pending} />
        {take && <VersionsStrip versions={versions} selectedId={take.id} onSelect={(id) => show(id, versions)} disabled={pending} />}
        {take && (
          <button
            type="button"
            onClick={startNew}
            disabled={pending}
            className="self-start text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:opacity-50"
          >
            Start new
          </button>
        )}
      </div>

      <ModelPicker models={models} editModels={editModels} canEdit={source !== null} value={model.slug} onChange={chooseModel} disabled={pending} />
      {editing && source && <EditChip source={source} versions={versions} onStop={() => setSlug(createSlug)} disabled={pending} />}
      <div className="flex flex-col gap-2">
        <Label htmlFor="prompt">Prompt</Label>
        <Textarea
          id="prompt"
          rows={4}
          placeholder={promptHint(editing, model.kind)}
          value={prompt}
          maxLength={model.schema.properties?.prompt?.maxLength}
          onChange={(e) => setPrompt(e.target.value)}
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
      <GenerateButton
        model={model}
        body={mapPending(body, () => ESTIMATE_PLACEHOLDER)}
        pending={pending}
        edit={editing}
        blockedReason={blockedReason}
        onConfirm={submit}
      />
    </div>
  );
}

function promptHint(editing: boolean, kind: string) {
  if (kind === "video-extend") return "Describe what happens next";
  return editing ? "Describe the change, e.g. make it snow" : "Describe your video";
}
