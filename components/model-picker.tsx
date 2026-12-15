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
import { cn } from "@/lib/utils";
import { kindText } from "@/lib/kinds";
import type { PricedModel } from "@/lib/model-types";
import { modelTags } from "@/lib/start-image";
import type { Fit } from "@/lib/video-fit";

/** Shows only some models, e.g. the ones with 21:9. `label` is shown above the list. */
export type ModelFilter = { label: string; keep: (model: PricedModel) => boolean };

/** One heading in the menu and its models. `hint` says what they do. */
export type ModelGroup = { label: string; hint?: string; items: PricedModel[] };

type Props = {
  groups: ModelGroup[];
  value: string;
  onChange: (slug: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filter: ModelFilter | null;
  onClearFilter: () => void;
  /** Edit models: can this one use the video on top? One that can't is greyed out, with the reason. */
  fitOf?: (model: PricedModel) => Fit | null;
  disabled?: boolean;
};

const nameOf = (m: PricedModel) =>
  [m.label, kindText(m.kind), m.usdFrom === null ? "not available" : `from $${m.usdFrom.toFixed(2)}`].join(" · ");

/** Every typed word must be in the name or the ratios, in any order: "kling image" finds "Kling 3.0 Pro · image to video". */
function matches(model: PricedModel, query: string) {
  const name = [nameOf(model), ...ratiosOf(model)].join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => name.includes(word));
}

/** The one model menu, with search and prices. The generator passes either Create models or edit models. */
export function ModelPicker({ groups: allGroups, value, onChange, open, onOpenChange, filter, onClearFilter, fitOf, disabled }: Props) {
  const blockedBy = (m: PricedModel) => {
    const fit = fitOf?.(m);
    return m.blocked ?? (fit?.state === "no" ? fit.text : null);
  };
  const groups = filter ? allGroups.map((g) => ({ ...g, items: g.items.filter((m) => blockedBy(m) === null && filter.keep(m)) })).filter((g) => g.items.length) : allGroups;
  const selected = allGroups.flatMap((g) => g.items).find((m) => m.slug === value) ?? null;
  const selectedFit = selected && fitOf?.(selected);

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
            {(group: ModelGroup) => (
              <ComboboxGroup key={group.label} items={group.items}>
                <ComboboxLabel>
                  <span className="font-medium text-foreground">{group.label}</span>
                  {group.hint && <span className="block">{group.hint}</span>}
                </ComboboxLabel>
                <ComboboxCollection>
                  {(m: PricedModel) => (
                    // Disabled items still react to the pointer, so the reason can show on hover.
                    <ComboboxItem key={m.slug} value={m} disabled={blockedBy(m) !== null} title={blockedBy(m) ?? undefined} className="data-disabled:pointer-events-auto">
                      <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        {nameOf(m)}
                        <Tags model={m} />
                        <FitNote fit={fitOf?.(m)} className="w-full" />
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FitNote fit={selectedFit} />
    </div>
  );
}

/** Why the model can't use the video on top, or what to know about it. */
function FitNote({ fit, className }: { fit?: Fit | null; className?: string }) {
  if (!fit?.text) return null;
  return <span className={cn("text-xs", fit.state === "no" ? "text-amber-300" : "text-muted-foreground", className)}>{fit.text}</span>;
}

/** What the model needs from you, and the shapes it makes. Hover for the list of ratios. */
function Tags({ model }: { model: PricedModel }) {
  return (
    <span className="flex flex-wrap gap-1" title={ratiosOf(model).join(", ") || undefined}>
      {modelTags(model).map((tag) => (
        <Badge key={tag} variant="outline" className="h-4 px-1.5 text-[10px]">
          {tag}
        </Badge>
      ))}
    </span>
  );
}
