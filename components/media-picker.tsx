"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { JsonSchema } from "@/lib/json-schema";
import { MAX_UPLOAD_BYTES, UPLOAD_TYPES, isPending, mediaKind } from "@/lib/media";

export type FinishedTake = { id: string; url: string; prompt: string | null };
export type PendingFile = { file: File; preview: string };

type Props = {
  name: string;
  prop: JsonSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  /** Keeps a local file until Generate; returns the "pending-upload:<id>" placeholder. */
  addFile: (file: File) => string;
  pendingFiles: Record<string, PendingFile>;
  finishedTakes: FinishedTake[];
  disabled?: boolean;
};

/** Picks media for one *_url / *_urls field: a file, a public URL, or a finished take. */
export function MediaPicker({ name, prop, value, onChange, addFile, pendingFiles, finishedTakes, disabled }: Props) {
  const [url, setUrl] = useState("");
  const kind = mediaKind(name, prop);
  const many = name.endsWith("_urls") || prop.type === "array";
  const max = many ? (prop.maxItems ?? 10) : 1;
  const items = (Array.isArray(value) ? value : value ? [value] : []).filter((v): v is string => typeof v === "string");
  const canAdd = items.length < max;

  const set = (next: string[]) => onChange(many ? next : next[0]);
  const add = (v: string) => set(many ? [...items, v] : [v]);
  const removeAt = (i: number) => set(items.filter((_, j) => j !== i));

  function pickFile(file: File | undefined) {
    if (!file) return;
    if (!UPLOAD_TYPES[kind].includes(file.type)) return toast.error(`${file.name}: use ${UPLOAD_TYPES[kind].join(", ")}`);
    if (file.size > MAX_UPLOAD_BYTES) return toast.error(`${file.name} is over 50 MB`);
    add(addFile(file));
  }

  function addUrl() {
    if (!/^https?:\/\/\S+$/.test(url.trim())) return toast.error("Paste a public http(s) URL");
    add(url.trim());
    setUrl("");
  }

  return (
    <div className="flex flex-col gap-2 rounded-md border border-dashed p-3">
      <p className="text-xs text-muted-foreground">
        {kind} · {UPLOAD_TYPES[kind].map((t) => t.split("/")[1]).join(", ")} · max 50 MB{many && ` · up to ${max}`}
      </p>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.map((v, i) => {
            const src = isPending(v) ? pendingFiles[v]?.preview : v;
            return (
              <div key={`${v}-${i}`} className="relative">
                <Preview kind={kind} src={src} />
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  disabled={disabled}
                  className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-background text-xs ring-1 ring-border"
                  aria-label="Remove"
                >
                  ×
                </button>
                {isPending(v) && <span className="absolute bottom-0.5 left-0.5 rounded bg-black/70 px-1 text-[10px]">uploads on Generate</span>}
              </div>
            );
          })}
        </div>
      )}

      {canAdd && (
        <div className="flex flex-col gap-2">
          <Input type="file" accept={UPLOAD_TYPES[kind].join(",")} disabled={disabled} onChange={(e) => (pickFile(e.target.files?.[0]), (e.target.value = ""))} />
          <div className="flex gap-2">
            <Input placeholder="…or paste a public URL" value={url} onChange={(e) => setUrl(e.target.value)} disabled={disabled} />
            <Button type="button" variant="outline" onClick={addUrl} disabled={disabled || !url}>
              Add
            </Button>
          </div>
          {kind === "video" && finishedTakes.length > 0 && (
            <Select value={null} onValueChange={(v) => v && add(v)} disabled={disabled}>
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
        </div>
      )}
    </div>
  );
}

function Preview({ kind, src }: { kind: string; src?: string }) {
  const cls = "size-20 rounded object-cover ring-1 ring-border";
  if (!src) return <div className={cls} />;
  if (kind === "video") return <video src={src} muted preload="metadata" className={cls} />;
  if (kind === "audio") return <div className={`${cls} flex items-center justify-center text-xs`}>audio</div>;
  // eslint-disable-next-line @next/next/no-img-element -- local previews and remote URLs from any host
  return <img src={src} alt="input" className={cls} />;
}
