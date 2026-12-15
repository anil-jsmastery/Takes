"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DropZone } from "@/components/drop-zone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatBytes } from "@/lib/format";
import { takesMany } from "@/lib/start-image";
import type { JsonSchema } from "@/lib/json-schema";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_TEXT, UPLOAD_TYPES, isPending, mediaKind, type MediaKind } from "@/lib/media";
import { shrinkImage } from "@/lib/shrink-image";

export type FinishedTake = { id: string; url: string; prompt: string | null };
/** note is shown under the preview, e.g. "Compressed from 13.2 MB to 212 KB". */
export type PendingFile = { file: File; preview: string; note?: string };

type Props = {
  name: string;
  prop: JsonSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  /** Keeps a local file until Generate; returns the "pending-upload:<id>" placeholder. */
  addFile: (file: File, note?: string) => string;
  pendingFiles: Record<string, PendingFile>;
  finishedTakes: FinishedTake[];
  disabled?: boolean;
};

const TYPE_NAMES: Record<MediaKind, string> = { image: "a JPEG, PNG or WebP image", video: "an MP4 video", audio: "a WAV file" };

/** Checks one file's type, shrinks it if it is a big image, then checks its size. Throws a message for the user. */
async function prepareFile(file: File, kind: MediaKind) {
  if (!UPLOAD_TYPES[kind].includes(file.type)) throw new Error(`${file.name} can't be used. Choose ${TYPE_NAMES[kind]}.`);
  const ready: { file: File; note?: string } = kind === "image" ? await shrinkImage(file) : { file };
  if (ready.file.size > MAX_UPLOAD_BYTES) throw new Error(`${file.name} is too big (${formatBytes(ready.file.size)}). The limit is ${MAX_UPLOAD_TEXT}.`);
  return ready;
}

/** Picks media for one *_url / *_urls field: a file, a public URL, or a finished take. */
export function MediaPicker({ name, prop, value, onChange, addFile, pendingFiles, finishedTakes, disabled }: Props) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false); // shrinking an image
  const kind = mediaKind(name, prop);
  const many = takesMany(name, prop);
  const max = many ? (prop.maxItems ?? 10) : 1;
  const items = (Array.isArray(value) ? value : value ? [value] : []).filter((v): v is string => typeof v === "string");
  const canAdd = items.length < max;
  const off = disabled || busy;

  const set = (next: string[]) => onChange(many ? next : next[0]);
  const add = (...added: string[]) => set([...items, ...added]);
  const removeAt = (i: number) => set(items.filter((_, j) => j !== i));

  async function addFiles(files: File[]) {
    const room = max - items.length;
    if (files.length > room) toast.error(room === 1 ? "Only one more file fits here, so the first one was used." : `Only ${room} more files fit here.`);
    setBusy(true);
    const added: string[] = [];
    for (const file of files.slice(0, room)) {
      try {
        const ready = await prepareFile(file, kind);
        added.push(addFile(ready.file, ready.note));
      } catch (err) {
        toast.error((err as Error).message);
      }
    }
    setBusy(false);
    if (added.length) add(...added);
  }

  function addUrl() {
    if (!/^https?:\/\/\S+$/.test(url.trim())) return toast.error("Paste a public http(s) URL");
    add(url.trim());
    setUrl("");
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((v, i) => {
        const local = isPending(v) ? pendingFiles[v] : undefined;
        return (
          <div key={`${v}-${i}`} className="flex items-center gap-3 rounded-md border p-2">
            <Preview kind={kind} src={isPending(v) ? local?.preview : v} />
            <div className="flex min-w-0 flex-col items-start gap-1 text-xs text-muted-foreground">
              {local && <span className="max-w-full truncate text-foreground">{local.file.name}</span>}
              {local?.note && <span>{local.note}</span>}
              {local && <span>Uploads when you confirm Generate</span>}
              <Button type="button" variant="outline" size="xs" onClick={() => removeAt(i)} disabled={off}>
                Remove
              </Button>
            </div>
          </div>
        );
      })}

      {canAdd && (
        <>
          <DropZone id={`field-${name}`} kind={kind} many={many} busy={busy} disabled={disabled} onFiles={addFiles} />
          <div className="flex gap-2">
            <Input placeholder="…or paste a public URL" value={url} onChange={(e) => setUrl(e.target.value)} disabled={off} />
            <Button type="button" variant="outline" onClick={addUrl} disabled={off || !url}>
              Add
            </Button>
          </div>
          {kind === "video" && finishedTakes.length > 0 && (
            <Select value={null} onValueChange={(v) => v && add(v)} disabled={off}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="…or use a finished take" />
              </SelectTrigger>
              <SelectContent>
                {finishedTakes.map((t) => (
                  <SelectItem key={t.id} value={t.url}>
                    {(t.prompt ?? t.id).slice(0, 50)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </>
      )}
    </div>
  );
}

function Preview({ kind, src }: { kind: string; src?: string }) {
  const cls = "size-24 shrink-0 rounded object-cover ring-1 ring-border";
  if (!src) return <div className={cls} />;
  if (kind === "video") return <video src={src} muted preload="metadata" className={cls} />;
  if (kind === "audio") return <div className={`${cls} flex items-center justify-center text-xs`}>audio</div>;
  // eslint-disable-next-line @next/next/no-img-element -- local previews and remote URLs from any host
  return <img src={src} alt="input" className={cls} />;
}
