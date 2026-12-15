import { XIcon } from "lucide-react";
import { firstWords, secondsIn } from "@/lib/edit-source";
import type { TakeJson } from "@/lib/take-json";
import { frameOf, frameText } from "@/lib/video-fit";

type Props = { source: TakeJson; versions: TakeJson[]; onStop: () => void; disabled?: boolean };

/** Says which video the edit applies to, with its length and size. The × goes back to making new videos. */
export function EditChip({ source, versions, onStop, disabled }: Props) {
  const seconds = secondsIn(source, versions);
  const frame = frameOf(source);
  return (
    <div className="flex max-w-full items-center gap-1 self-start rounded-full border bg-muted py-1 pr-1 pl-3 text-xs">
      <span className="truncate" title={source.prompt ?? undefined}>
        Editing: {firstWords(source.prompt)}
      </span>
      {seconds !== null && <span className="shrink-0 text-muted-foreground">· {seconds} s</span>}
      {frame && <span className="shrink-0 text-muted-foreground">· {frameText(frame)}</span>}
      <button
        type="button"
        onClick={onStop}
        disabled={disabled}
        aria-label="Stop editing"
        className="shrink-0 rounded-full p-1 text-muted-foreground hover:bg-background hover:text-foreground disabled:opacity-50"
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  );
}
