"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PricedModel } from "@/lib/model-types";

type Props = { id: string; label: string; models: PricedModel[]; value: string; onChange: (slug: string) => void; showKind?: boolean; disabled?: boolean };

/** A model menu with prices. Models without a known price are listed but can't be picked. */
export function ModelPicker({ id, label, models, value, onChange, showKind, disabled }: Props) {
  const nameOf = (m: PricedModel) =>
    [m.label, showKind && m.kind.replaceAll("-", " "), m.usdFrom === null ? "price unknown" : `from $${m.usdFrom.toFixed(2)}`].filter(Boolean).join(" · ");
  const items = Object.fromEntries(models.map((m) => [m.slug, nameOf(m)]));

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select items={items} value={value} onValueChange={(v) => v && onChange(v)} disabled={disabled}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {models.map((m) => (
            <SelectItem key={m.slug} value={m.slug} disabled={m.usdFrom === null}>
              {nameOf(m)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
