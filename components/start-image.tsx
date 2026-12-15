"use client";

import { MediaPicker, type PendingFile } from "@/components/media-picker";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { isReferenceKind } from "@/lib/kinds";
import { fieldLabel } from "@/lib/labels";
import type { PricedModel } from "@/lib/model-types";
import { needsFile } from "@/lib/needs";
import { startImageField, startImageInput } from "@/lib/start-image";

type Props = {
  model: PricedModel;
  images: string[];
  onChange: (images: string[]) => void;
  addFile: (file: File, note?: string) => string;
  pendingFiles: Record<string, PendingFile>;
  /** e.g. "Switched to Kling 3.0 Turbo · image to video" */
  note: string | null;
  onPickImageModel: () => void;
  disabled?: boolean;
};

/** "Start from an image": always on the form, also for models that only take text. */
export function StartImage({ model, images, onChange, addFile, pendingFiles, note, onPickImageModel, disabled }: Props) {
  const { name, prop } = startImageInput(model);
  const required = model.schema.required?.includes(name);
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`field-${name}`} className="gap-1">
        {isReferenceKind(model.kind) && startImageField(model) ? fieldLabel(name, model.schema) : "Start from an image"}{" "}
        {required ? <span className="text-red-400">*</span> : (!needsFile(model) || !startImageField(model)) && <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      <MediaPicker
        name={name}
        prop={prop}
        value={images}
        onChange={(v) => onChange([v ?? []].flat() as string[])}
        addFile={addFile}
        pendingFiles={pendingFiles}
        finishedTakes={[]}
        disabled={disabled}
      />
      <div role="status" className="text-xs text-muted-foreground empty:hidden">
        {note}
      </div>
      {images.length > 0 && !startImageField(model) && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-amber-300">
          <span>This model can&apos;t start from an image</span>
          <Button type="button" variant="outline" size="xs" onClick={onPickImageModel} disabled={disabled}>
            Pick an image model
          </Button>
        </div>
      )}
    </div>
  );
}
