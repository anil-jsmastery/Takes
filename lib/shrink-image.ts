import { formatBytes } from "./format";

// Shrinks big images in the browser, so uploads stay small. Browser only: it uses a canvas.

export const MAX_IMAGE_SIDE = 1280;
const JPEG_QUALITY = 0.8;

export type ShrunkImage = { file: File; note?: string };

/**
 * Returns the image with its longest side at most 1280 px, as a JPEG, plus a note for the preview.
 * An image that is already small enough comes back unchanged. Throws when the file isn't a readable image.
 */
export async function shrinkImage(file: File): Promise<ShrunkImage> {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} can't be read as an image.`);
  });
  try {
    const scale = MAX_IMAGE_SIDE / Math.max(image.width, image.height);
    if (scale >= 1) return { file };

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error(`This browser can't shrink ${file.name}.`);
    ctx.fillStyle = "white"; // JPEG has no transparency; without this, see-through parts turn black
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
    if (!blob) throw new Error(`${file.name} couldn't be shrunk.`);
    const small = new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
    // A file that was already tightly compressed can grow a little when it is saved again.
    const note =
      small.size < file.size
        ? `Compressed from ${formatBytes(file.size)} to ${formatBytes(small.size)}`
        : `Resized to ${canvas.width} × ${canvas.height} (${formatBytes(small.size)})`;
    return { file: small, note };
  } finally {
    image.close();
  }
}
