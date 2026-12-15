"use client";

import { isDone } from "@/lib/status";
import type { TakeJson } from "@/lib/take-json";
import { cn } from "@/lib/utils";

type Props = { versions: TakeJson[]; selectedId: string; onSelect: (id: string) => void; disabled?: boolean };

/** The original video and its edits, oldest first. Click one to load it. */
export function VersionsStrip({ versions, selectedId, onSelect, disabled }: Props) {
  if (versions.length < 2) return null;
  return (
    <div className="flex gap-3 overflow-x-auto pb-1" aria-label="Versions">
      {versions.map((v, i) => (
        <button
          key={v.id}
          type="button"
          onClick={() => onSelect(v.id)}
          disabled={disabled}
          aria-pressed={v.id === selectedId}
          title={v.prompt ?? undefined}
          className={cn("w-32 shrink-0 overflow-hidden rounded-md border text-left text-xs", v.id === selectedId ? "border-foreground" : "opacity-70 hover:opacity-100")}
        >
          <span className="flex aspect-video items-center justify-center bg-muted text-muted-foreground">
            {v.status === "completed" && v.resultUrl ? (
              <video src={`${v.resultUrl}#t=0.1`} muted playsInline preload="metadata" className="size-full object-cover" />
            ) : isDone(v.status) ? (
              "No video"
            ) : (
              "Working…"
            )}
          </span>
          <span className="block truncate px-2 py-1.5">{i === 0 ? "Original" : `Edit ${i}`}</span>
        </button>
      ))}
    </div>
  );
}
