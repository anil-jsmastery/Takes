"use client";

import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { kindText } from "@/lib/kinds";
import type { PricedModel } from "@/lib/model-types";

type Props = {
  models: PricedModel[]; // "Create"
  editModels: PricedModel[]; // "Edit this video"
  canEdit: boolean; // a finished video is on top
  value: string;
  onChange: (slug: string) => void;
  disabled?: boolean;
};

type Group = { label: string; hint: string | null; items: PricedModel[] };

const nameOf = (m: PricedModel) =>
  [m.label, kindText(m.kind), m.usdFrom === null ? "not available" : `from $${m.usdFrom.toFixed(2)}`].join(" · ");

/** Every typed word must be in the name, in any order: "kling image" finds "Kling 3.0 Pro · image to video". */
function matches(model: PricedModel, query: string) {
  const name = nameOf(model).toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => name.includes(word));
}

/** The one model menu, with search and prices. Edit models can be picked only when there is a video to edit. */
export function ModelPicker({ models, editModels, canEdit, value, onChange, disabled }: Props) {
  const groups: Group[] = [
    { label: "Create", hint: null, items: models },
    { label: "Edit this video", hint: canEdit ? null : "Generate a video first", items: editModels },
  ];
  const selected = [...models, ...editModels].find((m) => m.slug === value) ?? null;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="model">Model</Label>
      <Combobox
        items={groups}
        value={selected}
        onValueChange={(m: PricedModel | null) => m && onChange(m.slug)}
        itemToStringLabel={nameOf}
        isItemEqualToValue={(a: PricedModel, b: PricedModel) => a.slug === b.slug}
        filter={matches}
        disabled={disabled}
      >
        <ComboboxTrigger id="model" render={<Button variant="outline" className="w-full justify-between font-normal" />}>
          <span className="truncate">
            <ComboboxValue />
          </span>
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput showTrigger={false} placeholder="Search models, e.g. kling image" aria-label="Search models" />
          <ComboboxEmpty>No model matches.</ComboboxEmpty>
          <ComboboxList>
            {(group: Group) => (
              <ComboboxGroup key={group.label} items={group.items}>
                <ComboboxLabel>
                  {group.label}
                  {group.hint && <span className="italic"> · {group.hint}</span>}
                </ComboboxLabel>
                <ComboboxCollection>
                  {(m: PricedModel) => {
                    const reason = m.blocked ?? group.hint;
                    return (
                      // Disabled items still react to the pointer, so the reason can show on hover.
                      <ComboboxItem key={m.slug} value={m} disabled={reason !== null} title={reason ?? undefined} className="data-disabled:pointer-events-auto">
                        {nameOf(m)}
                      </ComboboxItem>
                    );
                  }}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
