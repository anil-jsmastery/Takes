"use client";

import { useId } from "react";
import { ratioNumber } from "@/lib/aspect";
import { cn } from "@/lib/utils";

type Option = { value: unknown; label: string };

type Props = {
  labelledBy: string;
  options: Option[];
  value: unknown;
  onChange: (value: unknown) => void;
  /** Draw each option as a small rectangle in its ratio. */
  shapes?: boolean;
  /** Clicking the chosen chip again clears it. For optional fields. */
  clearable?: boolean;
  disabled?: boolean;
};

/** One choice from a short list, all visible at once. These are radio buttons, so the arrow keys work. */
export function OptionChips({ labelledBy, options, value, onChange, shapes, clearable, disabled }: Props) {
  const group = useId();
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const checked = o.value === value;
        return (
          <label
            key={String(o.value)}
            className={cn(
              "relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border px-3 py-1.5 text-xs text-muted-foreground transition-colors select-none hover:border-foreground/40 has-focus-visible:ring-2 has-focus-visible:ring-ring",
              shapes && "min-w-14 px-2",
              checked && "border-primary bg-primary/10 text-foreground",
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <input
              type="radio"
              name={group}
              className="absolute inset-0 size-full cursor-[inherit] opacity-0"
              checked={checked}
              onChange={() => onChange(o.value)}
              onClick={() => checked && clearable && onChange(undefined)}
              disabled={disabled}
            />
            {shapes && <Shape ratio={ratioNumber(o.value)} />}
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

const LONGEST = 24; // px

/** A rectangle in the ratio's shape. Dashed when the model picks the shape itself. */
function Shape({ ratio }: { ratio: number | null }) {
  const size = ratio === null ? { width: 20, height: 20 } : { width: LONGEST * Math.min(1, ratio), height: LONGEST * Math.min(1, 1 / ratio) };
  return (
    <span aria-hidden className="flex size-6 items-center justify-center">
      <span style={size} className={cn("rounded-[2px] border-[1.5px] border-current", ratio === null && "border-dashed")} />
    </span>
  );
}
