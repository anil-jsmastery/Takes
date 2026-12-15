"use client";

import { Slider } from "@/components/ui/slider";
import type { JsonSchema } from "@/lib/json-schema";

/** The seconds a duration field accepts, or null when the schema gives no range (then it stays a number box). */
export function durationSteps(prop: JsonSchema): number[] | null {
  if (prop.enum) return prop.enum.length > 1 && prop.enum.every((v) => typeof v === "number") ? [...(prop.enum as number[])].sort((a, b) => a - b) : null;
  const { minimum: min, maximum: max, multipleOf: step = 1 } = prop;
  if (min === undefined || max === undefined || max <= min) return null;
  return Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step);
}

type Props = { labelledBy: string; steps: number[]; value: unknown; onChange: (seconds: number) => void; disabled?: boolean };

/** A slider that stops only at the seconds the model accepts. */
export function DurationSlider({ labelledBy, steps, value, onChange, disabled }: Props) {
  const index = Math.max(0, steps.indexOf(Number(value)));
  return (
    <div className="flex items-center gap-3 text-sm tabular-nums">
      <span className="text-xs text-muted-foreground">{steps[0]} s</span>
      <Slider
        aria-labelledby={labelledBy}
        value={[index]}
        min={0}
        max={steps.length - 1}
        step={1}
        onValueChange={(v) => onChange(steps[Array.isArray(v) ? v[0] : (v as number)])}
        valueText={(i) => `${steps[i]} seconds`}
        disabled={disabled}
        className="flex-1"
      />
      <span className="text-xs text-muted-foreground">{steps[steps.length - 1]} s</span>
      <output className="w-12 rounded-md border px-2 py-1 text-center">{value === undefined ? "–" : `${value} s`}</output>
    </div>
  );
}
