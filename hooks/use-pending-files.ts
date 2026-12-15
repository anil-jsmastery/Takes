"use client";

import { useState } from "react";
import { toast } from "sonner";
import { uploadMedia } from "@/app/actions";
import type { PendingFile } from "@/components/media-picker";
import type { FormValues } from "@/lib/json-schema";
import { PENDING_PREFIX, mapPending } from "@/lib/media";

// Stands in for a local file while estimating; the price doesn't depend on the image itself.
export const ESTIMATE_PLACEHOLDER = "https://example.com/pending-upload.jpg";

/** Keeps picked files in the browser until Generate is confirmed, then uploads them. */
export function usePendingFiles() {
  const [files, setFiles] = useState<Record<string, PendingFile>>({});

  function addFile(file: File, note?: string) {
    const id = `${PENDING_PREFIX}${crypto.randomUUID()}`;
    setFiles((prev) => ({ ...prev, [id]: { file, preview: URL.createObjectURL(file), note } }));
    return id;
  }

  /** Returns the body with real URLs in place of local files, or null when an upload failed. */
  async function uploadPending(body: FormValues): Promise<FormValues | null> {
    const urls: Record<string, string> = {};
    for (const [id, { file }] of Object.entries(files)) {
      if (!JSON.stringify(body).includes(id)) continue; // removed from the form
      const form = new FormData();
      form.append("file", file);
      const result = await uploadMedia(form);
      if ("error" in result) {
        toast.error(`${result.error} Nothing was generated.`);
        return null;
      }
      urls[id] = result.url;
    }
    return mapPending(body, (id) => urls[id] ?? id);
  }

  return { files, addFile, uploadPending };
}
