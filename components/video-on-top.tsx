import { Switch } from "@/components/ui/switch";
import { firstWords } from "@/lib/edit-source";
import type { TakeJson } from "@/lib/take-json";

// Stands for "the finished video on top" in a form's settings. The generator swaps it for the video's URL.
export const VIDEO_ON_TOP = "video-on-top";

type Props = {
  name: string;
  on: boolean;
  onChange: (on: boolean) => void;
  source: TakeJson | null; // the finished video on top
  disabled?: boolean;
};

/** The input for a video field on the landing page. Only videos made here can be used, so there is no upload. */
export function VideoOnTop({ name, on, onChange, source, disabled }: Props) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-dashed p-3 text-sm">
      <Switch id={`field-${name}`} checked={on && source !== null} onCheckedChange={onChange} disabled={disabled || source === null} />
      {source ? (
        <span className="min-w-0 truncate">Use the video on top: {firstWords(source.prompt)}</span>
      ) : (
        <span className="text-muted-foreground">Generate a video first. Then you can use it here.</span>
      )}
    </div>
  );
}
