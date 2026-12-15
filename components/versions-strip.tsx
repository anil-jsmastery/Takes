"use client";

import { errorText } from "@/lib/labels";
import type { TakeJson } from "@/lib/take-json";
import { cn } from "@/lib/utils";

type Props = { versions: TakeJson[]; selectedId: string; onSelect: (id: string) => void; disabled?: boolean };

/** What a version without a video shows instead. Everything else is still on its way. */
const NO_VIDEO: Record<string, { text: string; className?: string }> = {
  completed: { text: "No video" },
  failed: { text: "Failed", className: "font-medium text-red-400" },
  error: { text: "Failed", className: "font-medium text-red-400" },
  nsfw: { text: "Blocked", className: "font-medium text-red-400" },
  canceled: { text: "Canceled" },
};

/** The original video and its edits, oldest first. Click one to load it. */
export function VersionsStrip({ versions, selectedId, onSelect, disabled }: Props) {
  if (versions.length < 2) return null;
  return (
    <div className="flex gap-3 overflow-x-auto pb-1" aria-label="Versions">
      {versions.map((v, i) => {
        const state = NO_VIDEO[v.status] ?? { text: "Working…" };
        return (
          <button
            key={v.id}
            type="button"
            onClick={() => onSelect(v.id)}
            disabled={disabled}
            aria-pressed={v.id === selectedId}
            title={(v.error && errorText(v.error)) || v.prompt || undefined}
            className={cn("w-32 shrink-0 overflow-hidden rounded-md border text-left text-xs", v.id === selectedId ? "border-foreground" : "opacity-70 hover:opacity-100")}
          >
            <span className="flex aspect-video items-center justify-center bg-muted text-muted-foreground">
              {v.status === "completed" && v.resultUrl ? (
                <video src={`${v.resultUrl}#t=0.1`} muted playsInline preload="metadata" className="size-full object-cover" />
              ) : (
                <span className={state.className}>{state.text}</span>
              )}
            </span>
            <span className="block truncate px-2 py-1.5">{i === 0 ? "Original" : `Edit ${i}`}</span>
          </button>
        );
      })}
    </div>
  );
}
