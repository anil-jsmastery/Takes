"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { createTake } from "@/app/actions";
import { EditChip } from "@/components/edit-chip";
import { EditStart } from "@/components/edit-start";
import { GenerateButton } from "@/components/generate-button";
import { MediaPicker } from "@/components/media-picker";
import { ModelForm } from "@/components/model-form";
import { ModelPicker, type ModelFilter, type ModelGroup } from "@/components/model-picker";
import { Player } from "@/components/player";
import { RatioHint } from "@/components/ratio-hint";
import { StartImage } from "@/components/start-image";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VersionsStrip } from "@/components/versions-strip";
import { VIDEO_ON_TOP, VideoOnTop } from "@/components/video-on-top";
import { ESTIMATE_PLACEHOLDER, usePendingFiles } from "@/hooks/use-pending-files";
import { useTakePoll } from "@/hooks/use-take-poll";
import { ratioNumber, ratiosOf } from "@/lib/aspect";
import { hasVideo, ratioIn } from "@/lib/edit-source";
import { generatorFields } from "@/lib/form-fields";
import { buildBody, type FormValues } from "@/lib/json-schema";
import { DEFAULT_EDIT_MODEL, DEFAULT_MODEL, EDIT_GROUPS, kindText } from "@/lib/kinds";
import { isVideoField, mapPending, videoFieldOf } from "@/lib/media";
import type { PricedModel } from "@/lib/model-types";
import { billsInputVideo } from "@/lib/price-math";
import { carrySettings, imageRoom, imageVersionOf, startImageField, startValues, takesMany } from "@/lib/start-image";
import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";

type Props = {
  models: PricedModel[]; // for Create mode, in menu order
  editModels: PricedModel[]; // for edit mode, in menu order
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
  const [startImages, setStartImages] = useState<string[]>([]); // shared by all Create models
  const [textSlug, setTextSlug] = useState<string | null>(null); // the text-to-video model an image made us leave
  const [switchNote, setSwitchNote] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuFilter, setMenuFilter] = useState<(ModelFilter & { ratio?: string }) | null>(null);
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

  const settingsOf = (m: PricedModel) => settings[m.slug] ?? startValues(m);
  const values: FormValues = { ...settingsOf(model), prompt };
  // Every video input is the video on top: always for an edit, and when switched on for other models.
  // The server finds the take from this URL, and refuses videos that weren't made here.
  const videoFields = Object.entries(model.schema.properties ?? {}).flatMap(([name, prop]) => (isVideoField(name, prop) ? [name] : []));
  const filled: FormValues = { ...values };
  for (const name of videoFields) {
    const url = name === videoField || (!editing && values[name] === VIDEO_ON_TOP) ? source?.resultUrl : undefined;
    filled[name] = url && name.endsWith("_urls") ? [url] : url;
  }
  const startField = editing ? undefined : startImageField(model);
  if (startField) filled[startField] = takesMany(startField, model.schema.properties![startField]) ? startImages : startImages[0];
  // The video on top and the start image are kept elsewhere, not in the model's settings.
  const ownSettings = (v: FormValues) => Object.fromEntries(Object.entries(v).filter(([name]) => !videoFields.includes(name) && name !== startField));
  const body = buildBody(model.schema, filled);

  const changeSettings = (change: FormValues) =>
    setSettings((prev) => ({ ...prev, [model.slug]: { ...(prev[model.slug] ?? startValues(model)), ...change } }));

  /** Shows one take and puts its id in the URL, so a reload comes back to it. */
  function show(id: string, nextVersions: TakeJson[]) {
    setSaved(nextVersions);
    setSelectedId(id);
    window.history.replaceState(null, "", `?take=${id}`);
  }

  /** Selects a Create model, keeping the settings of `from` that fit it. */
  function switchTo(next: PricedModel, from: PricedModel, note: string) {
    const own = settingsOf(next);
    setSettings((prev) => ({ ...prev, [next.slug]: { ...own, ...carrySettings(from, settingsOf(from), next) } }));
    setSlug(next.slug);
    setCreateSlug(next.slug);
    setSwitchNote(`${note} ${next.label} · ${kindText(next.kind)}`);
  }

  function changeStartImages(images: string[]) {
    setStartImages(images);
    setSwitchNote(null);
    const imageVersion = images.length ? imageVersionOf(model!, models) : undefined;
    const textVersion = images.length ? undefined : models.find((m) => m.slug === textSlug);
    if (imageVersion) {
      setTextSlug(model!.slug);
      switchTo(imageVersion, model!, "Switched to");
    } else if (textVersion) {
      setTextSlug(null);
      switchTo(textVersion, model!, "Switched back to");
    }
  }

  function chooseModel(nextSlug: string) {
    const next = [...models, ...editModels].find((m) => m.slug === nextSlug);
    if (!next) return;
    setSlug(next.slug);
    setSwitchNote(null);
    const ratio = menuFilter?.ratio; // picked from "models with 21:9": start with that ratio
    if (ratio) setSettings((prev) => ({ ...prev, [next.slug]: { ...settingsOf(next), aspect_ratio: ratio } }));
    if (editModels.includes(next)) return;
    setCreateSlug(next.slug);
    setTextSlug(null);
    const room = imageRoom(next);
    if (startImages.length > room) {
      setStartImages(startImages.slice(0, room));
      toast.info(`This model takes ${room === 1 ? "one image, so only the first one was" : `${room} images, so only the first ${room} were`} kept.`);
    }
    // The image stays when the model changes, so a text-to-video model becomes its image-to-video version.
    const imageVersion = startImages.length ? imageVersionOf(next, models) : undefined;
    if (imageVersion) {
      setTextSlug(next.slug);
      switchTo(imageVersion, next, "Your image is kept. Switched to");
    }
  }

  /** Edit mode is on while an edit model is selected. Going back selects the Create model from before. */
  function startEditing() {
    const usable = editModels.filter((m) => !m.blocked);
    const first = usable.find((m) => m.slug === DEFAULT_EDIT_MODEL) ?? usable[0];
    if (first) chooseModel(first.slug);
  }
  const backToCreate = () => setSlug(createSlug);

  function openMenu(filter: ModelFilter & { ratio?: string }) {
    setMenuFilter(filter);
    setMenuOpen(true);
  }

  function startNew() {
    setSaved([]);
    setSelectedId(null);
    setSlug(createSlug);
    setEditPrompt("");
    window.history.replaceState(null, "", window.location.pathname);
  }

  function submit(idempotencyKey: string) {
    // The progress shows up there. scroll-padding-top in globals.css leaves room for the sticky header.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    topRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    startTransition(async () => {
      const finalBody = await uploadPending(body);
      if (!finalBody) return;
      // Keep the uploaded URLs, so a second try doesn't upload again. Video fields keep following the video on top.
      changeSettings(ownSettings(finalBody));
      if (startField && finalBody[startField]) setStartImages([finalBody[startField]].flat() as string[]);
      const result = await createTake(model!.slug, finalBody, idempotencyKey);
      if ("error" in result) return void toast.error(result.error);
      if (editing) setSentEditId(result.take.id);
      show(result.take.id, result.take.parentId ? [...versions, result.take] : [result.take]);
    });
  }

  // Needed media (such as a first frame) sits next to the prompt; everything else is under "More settings".
  const { main: mainFields, more: moreFields } = generatorFields(model, filled, startField);

  const fields = (only: string[]) => (
    <ModelForm
      key={model.slug}
      model={model}
      values={filled}
      onChange={(next) => changeSettings(ownSettings(next))}
      disabled={pending}
      only={only}
      jsonEditor={false}
      renderHint={(name) =>
        name === "aspect_ratio" && (
          <RatioHint
            model={model}
            // With an image on the form, only count models that can use it.
            models={editing ? editModels : models.filter((m) => !startImages.length || startImageField(m))}
            onFind={(ratio) =>
              openMenu({
                label: `Supports ${ratio}`,
                ratio,
                keep: (m) => ratiosOf(m).includes(ratio) && editModels.includes(m) === editing && (editing || !startImages.length || !!startImageField(m)),
              })
            }
            disabled={pending}
          />
        )
      }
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

  const unusedImage = !editing && startImages.length > 0 && !startField;
  const blockedReason = unusedImage
    ? "This model can't start from an image. Pick an image model, or remove the image."
    : !editing || source
      ? undefined
      : take && !isDone(take.status)
        ? "You can edit this video when it's finished."
        : "There is no finished video on top to edit. Pick another version, or go back to create.";

  const groups: ModelGroup[] = editing
    ? EDIT_GROUPS.map((g) => ({ ...g, items: editModels.filter((m) => g.kinds.includes(m.kind)) })).filter((g) => g.items.length)
    : [{ label: "Create", items: models }];

  // While a new take is being sent, its shape is the one on the form. An edit keeps the shape of its video.
  const formRatio = ratioNumber(values.aspect_ratio);
  const ratio = pending ? (formRatio ?? (editing && take ? ratioIn(take, versions) : null)) : take && ratioIn(take, versions);

  return (
    <div className="flex flex-col gap-5 rounded-xl border bg-card p-4 sm:p-5">
      <div ref={topRef} className="flex flex-col gap-3">
        <Player take={take} slow={slow} submitting={pending} ratio={ratio} />
        {take && <VersionsStrip versions={versions} selectedId={take.id} onSelect={(id) => show(id, versions)} disabled={pending} />}
        {!editing && source && <EditStart onStart={startEditing} disabled={pending} />}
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

      {editing && (
        <button
          type="button"
          autoFocus // "Edit this video" is gone now, so keyboard users continue here
          onClick={backToCreate}
          disabled={pending}
          className="self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
        >
          ← Back to create
        </button>
      )}
      <ModelPicker
        key={editing ? "edit" : "create"}
        groups={groups}
        value={model.slug}
        onChange={chooseModel}
        open={menuOpen}
        onOpenChange={setMenuOpen}
        filter={menuFilter}
        onClearFilter={() => setMenuFilter(null)}
        disabled={pending}
      />
      {editing && source && <EditChip source={source} versions={versions} onStop={backToCreate} disabled={pending} />}
      {!editing && (
        <StartImage
          model={model}
          images={startImages}
          onChange={changeStartImages}
          addFile={addFile}
          pendingFiles={files}
          note={switchNote}
          onPickImageModel={() => openMenu({ label: "Image to video", keep: (m) => m.kind === "image-to-video" })}
          disabled={pending}
        />
      )}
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
      {editing && model.pricing && (
        <p className="text-xs text-muted-foreground">
          {billsInputVideo(model.pricing, body)
            ? "Edits are billed for the input video plus the new video (e.g. a 4 s edit ≈ 8 s of video)."
            : "This model bills for the new video only."}
        </p>
      )}
      {!editing && !source && <p className="text-xs text-muted-foreground">After your video is ready, you can edit it with words.</p>}
    </div>
  );
}

function promptHint(editing: boolean, kind: string) {
  if (kind === "video-extend") return "Describe what happens next";
  return editing ? "Describe the change, e.g. make it snow" : "Describe your video";
}
