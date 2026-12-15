// Reads a video's real size and length from its file header. No Next.js imports, so scripts can use it.
import { createFile, MP4BoxBuffer, type Movie } from "mp4box";

const CHUNK_BYTES = 256 * 1024;
const MAX_CHUNKS = 20; // headers are far smaller than this; it only stops a broken file
const TIMEOUT_MS = 10_000;

/** The columns of a take that describe its video file. */
export type VideoFacts = { videoWidth: number; videoHeight: number; videoSeconds: number; videoBytes: number | null };

/**
 * Downloads only the parts of an MP4 that hold its header. The header can be at the start or at the end,
 * so mp4box says which byte to read next. Returns null when the file can't be read.
 */
export async function readVideoFacts(url: string): Promise<VideoFacts | null> {
  const file = createFile();
  let movie: Movie | undefined;
  file.onReady = (info) => (movie = info);

  try {
    let start = 0;
    let bytes: number | null = null;
    for (let i = 0; i < MAX_CHUNKS && !movie && (bytes === null || start < bytes); i++) {
      const res = await fetch(url, {
        headers: { Range: `bytes=${start}-${start + CHUNK_BYTES - 1}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      if (res.status !== 206) return null; // expired, or a server that would send the whole file
      bytes = Number(res.headers.get("content-range")?.split("/")[1]) || null;
      start = file.appendBuffer(MP4BoxBuffer.fromArrayBuffer(await res.arrayBuffer(), start)) ?? start + CHUNK_BYTES;
    }

    const track = movie?.videoTracks[0];
    if (!movie || !track?.video) return null;
    return {
      videoWidth: track.video.width,
      videoHeight: track.video.height,
      videoSeconds: Number((movie.duration / movie.timescale).toFixed(2)),
      videoBytes: bytes,
    };
  } catch {
    return null; // a size we can't read must never fail the take
  }
}
