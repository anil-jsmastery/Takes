import { Button } from "@/components/ui/button";

type Props = { onStart: () => void; disabled?: boolean };

/** Shown under a finished video: the way into edit mode. */
export function EditStart({ onStart, disabled }: Props) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border p-3">
      <Button onClick={onStart} disabled={disabled} className="w-full sm:w-auto sm:self-start">
        <span aria-hidden>✏️</span> Edit this video
      </Button>
      <p className="text-sm text-muted-foreground">
        Change this video with words — e.g. make it night, add snow, change the style. You get a new version; the original is kept.
      </p>
    </div>
  );
}
