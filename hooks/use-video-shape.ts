"use client";

import { useCallback, useState } from "react";

/**
 * A video's real shape (width / height), read from the file once it has loaded.
 * Until then it is the expected one, or 16:9. Pass `measure` to the video's ref and call it in onLoadedMetadata:
 * a fast video can be loaded before React listens.
 */
export function useVideoShape(expected: number | null) {
  const [real, setReal] = useState<number | null>(null);
  const measure = useCallback((video: HTMLVideoElement | null) => {
    if (video?.videoWidth && video.videoHeight) setReal(video.videoWidth / video.videoHeight);
  }, []);
  return { ratio: real ?? expected ?? 16 / 9, measure };
}
