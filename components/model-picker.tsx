"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PricedModel } from "@/lib/model-types";

type Props = {
  models: PricedModel[]; // "Create"
  editModels: PricedModel[]; // "Edit this video"
  canEdit: boolean; // a finished video is on top
  value: string;
  onChange: (slug: string) => void;
  disabled?: boolean;
};

const nameOf = (m: PricedModel) =>
  [m.label, m.kind.replaceAll("-", " "), m.usdFrom === null ? "price unknown" : `from $${m.usdFrom.toFixed(2)}`].join(" · ");

/** The one model menu, with prices. Edit models can be picked only when there is a video to edit. */
export function ModelPicker({ models, editModels, canEdit, value, onChange, disabled }: Props) {
  const items = Object.fromEntries([...models, ...editModels].map((m) => [m.slug, nameOf(m)]));
  const hint = !editModels.length ? "No edit models yet" : !canEdit ? "Generate a video first" : null;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="model">Model</Label>
      <Select items={items} value={value} onValueChange={(v) => v && onChange(v)} disabled={disabled}>
        <SelectTrigger id="model" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            <SelectLabel>Create</SelectLabel>
            {models.map((m) => (
              <SelectItem key={m.slug} value={m.slug}>
                {nameOf(m)}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>
              Edit this video
              {hint && <span className="italic"> · {hint}</span>}
            </SelectLabel>
            {editModels.map((m) => (
              <SelectItem key={m.slug} value={m.slug} disabled={!canEdit}>
                {nameOf(m)}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
