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
import { XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ratiosOf } from "@/lib/aspect";
import { kindText } from "@/lib/kinds";
import type { PricedModel } from "@/lib/model-types";
import { inputTags } from "@/lib/start-image";

/** Shows only some models, e.g. the ones with 21:9. `label` is shown above the list. */
export type ModelFilter = { label: string; keep: (model: PricedModel) => boolean };

type Props = {
  models: PricedModel[]; // "Create"
  editModels: PricedModel[]; // "Edit this video"
  canEdit: boolean; // a finished video is on top
  value: string;
  onChange: (slug: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filter: ModelFilter | null;
  onClearFilter: () => void;
  disabled?: boolean;
};

type Group = { label: string; hint: string | null; items: PricedModel[] };

const nameOf = (m: PricedModel) =>
  [m.label, kindText(m.kind), m.usdFrom === null ? "not available" : `from $${m.usdFrom.toFixed(2)}`].join(" · ");

/** Every typed word must be in the name or the ratios, in any order: "kling image" finds "Kling 3.0 Pro · image to video". */
function matches(model: PricedModel, query: string) {
  const name = [nameOf(model), ...ratiosOf(model)].join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => name.includes(word));
}

/** The one model menu, with search and prices. Edit models can be picked only when there is a video to edit. */
export function ModelPicker({ models, editModels, canEdit, value, onChange, open, onOpenChange, filter, onClearFilter, disabled }: Props) {
  const allGroups: Group[] = [
    { label: "Create", hint: null, items: models },
    { label: "Edit this video", hint: canEdit ? null : "Generate a video first", items: editModels },
  ];
  const groups = filter ? allGroups.map((g) => ({ ...g, items: g.items.filter((m) => !m.blocked && filter.keep(m)) })).filter((g) => g.items.length) : allGroups;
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
        open={open}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={(isOpen) => !isOpen && onClearFilter()} // after the closing animation, so the list doesn't jump
        disabled={disabled}
      >
        <ComboboxTrigger id="model" render={<Button variant="outline" className="w-full justify-between font-normal" />}>
          <span className="truncate">
            <ComboboxValue />
          </span>
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput showTrigger={false} placeholder="Search models, e.g. kling image" aria-label="Search models" />
          {filter && (
            <div className="px-2 pt-2">
              <Badge variant="secondary" className="gap-1 pr-1">
                {filter.label}
                <button type="button" onClick={onClearFilter} aria-label="Show all models" className="rounded-full p-0.5 hover:bg-background">
                  <XIcon className="size-3" />
                </button>
              </Badge>
            </div>
          )}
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
                        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                          {nameOf(m)}
                          <Tags model={m} />
                        </span>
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

/** What the model accepts, and how many ratios it has. */
function Tags({ model }: { model: PricedModel }) {
  const ratios = ratiosOf(model);
  return (
    <span className="flex shrink-0 gap-1">
      {inputTags(model).map((tag) => (
        <Badge key={tag} variant="outline" className="h-4 px-1.5 text-[10px]">
          {tag}
        </Badge>
      ))}
      <Badge variant="secondary" className="h-4 px-1.5 text-[10px]" title={ratios.join(", ") || "This model has no ratio setting"}>
        {ratios.length === 0 ? "no ratio setting" : ratios.length === 1 ? "1 ratio" : `${ratios.length} ratios`}
      </Badge>
    </span>
  );
}
