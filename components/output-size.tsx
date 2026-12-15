"use client";

import { OptionChips } from "@/components/option-chips";
import { Label } from "@/components/ui/label";
import type { PricedModel } from "@/lib/model-types";
import { onlySize, sizeOptions } from "@/lib/output-size";
import { nextSize, sizeOf, type VideoSize } from "@/lib/video-fit";

type Props = {
  model: PricedModel;
  value: unknown;
  onChange: (value: unknown) => void;
  /** The video that is edited. */
  source: VideoSize | null;
  disabled?: boolean;
};

/** The size of the edited video, right under the prompt because it decides the price. */
export function OutputSize({ model, value, onChange, source, disabled }: Props) {
  const options = sizeOptions(model);
  const only = onlySize(model);
  const hints = options.flatMap((o) => o.hint ?? []);

  const sourceSize = source && sizeOf(source);
  const canGoHigher = sourceSize && options.some((o) => o.lines > sourceSize.lines);
  const better = canGoHigher ? nextSize(sourceSize.lines) : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <Label id="output-size-label">Output size</Label>
      {options.length > 1 ? (
        <OptionChips
          labelledBy="output-size-label"
          options={options.map((o, i) => ({ value: o.value, label: i === 0 ? `${o.name} (cheapest)` : o.name }))}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      ) : (
        <p className="text-sm text-muted-foreground">{only ? `Always ${only} with this model` : "Keeps the original video's size"}</p>
      )}
      {hints.length > 0 && <p className="text-xs text-muted-foreground">{hints.join(" · ")}</p>}
      {sourceSize && better && (
        <p className="text-xs text-muted-foreground">
          Your video is {sourceSize.name}; generate it at {better} or higher for sharper edits.
        </p>
      )}
    </div>
  );
}
