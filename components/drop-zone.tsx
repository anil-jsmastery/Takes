"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { UploadIcon } from "lucide-react";
import { UPLOAD_TYPES, type MediaKind } from "@/lib/media";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  kind: MediaKind;
  many: boolean;
  busy: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
};

/** A box that takes files by drag and drop, by click, and (for images) by paste. */
export function DropZone({ id, kind, many, busy, disabled, onFiles }: Props) {
  const [dragging, setDragging] = useState(false);
  const zoneRef = useRef<HTMLLabelElement>(null);
  const off = disabled || busy;

  // Paste works anywhere on the page. The first empty image field you can see takes the image,
  // unless another field's box has the focus. preventDefault marks the paste as taken.
  const onPaste = useEffectEvent((e: ClipboardEvent) => {
    const zone = zoneRef.current;
    if (kind !== "image" || off || !zone || e.defaultPrevented || !e.clipboardData) return;
    const files = [...e.clipboardData.files];
    if (!files.length || !zone.checkVisibility()) return;
    const focused = document.activeElement;
    if (focused?.closest("[data-drop-zone]") && !zone.contains(focused)) return;
    // Text copied from Word or Excel also brings a picture of itself. In a text box, the text wins.
    const typing = focused?.matches("textarea, input:not([type=file])");
    if (typing && e.clipboardData.types.includes("text/plain")) return;
    e.preventDefault();
    onFiles(files);
  });
  useEffect(() => {
    const listener = (e: ClipboardEvent) => onPaste(e);
    window.addEventListener("paste", listener);
    return () => window.removeEventListener("paste", listener);
  }, []);

  return (
    <label
      ref={zoneRef}
      data-drop-zone
      onDragOver={(e) => {
        e.preventDefault(); // without this the browser opens the file instead
        if (!off) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!off) onFiles([...e.dataTransfer.files]);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-1 rounded-md border border-dashed px-3 py-6 text-center text-sm transition-colors hover:border-foreground/40 focus-within:ring-2 focus-within:ring-ring",
        dragging && "border-solid border-primary bg-primary/10",
        off && "cursor-not-allowed opacity-60",
      )}
    >
      <UploadIcon className="size-5 text-muted-foreground" />
      <span>{busy ? "Preparing the image…" : dragging ? "Drop it here" : `Drop ${NAMES[kind]} here, or click to choose`}</span>
      <span className="text-xs text-muted-foreground">{HINTS[kind]}</span>
      <input
        id={id}
        type="file"
        className="sr-only"
        accept={UPLOAD_TYPES[kind].join(",")}
        multiple={many}
        disabled={off}
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = ""; // so the same file can be picked again
        }}
      />
    </label>
  );
}

const NAMES: Record<MediaKind, string> = { image: "an image", video: "a video", audio: "an audio file" };

const HINTS: Record<MediaKind, string> = {
  image: "JPEG, PNG or WebP. You can also paste one (Ctrl/Cmd+V). Big images are shrunk first.",
  video: "MP4, up to 4 MB",
  audio: "WAV, up to 4 MB",
};
