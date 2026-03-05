const ACCEPTED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
];
const MAX_SIZE_MB = 50;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

export function validateFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return `unsupportedFormat:${file.type}`;
  }
  if (file.size > MAX_SIZE_BYTES) {
    return `imageTooLarge:${MAX_SIZE_MB}`;
  }
  return null;
}

export async function decodeImage(
  file: File
): Promise<{ bitmap: ImageBitmap; width: number; height: number }> {
  const blob = new Blob([await file.arrayBuffer()], { type: file.type });
  const bitmap = await createImageBitmap(blob);
  return {
    bitmap,
    width: bitmap.width,
    height: bitmap.height,
  };
}

export function createThumbnailUrl(
  bitmap: ImageBitmap,
  maxSize: number = 200
): string {
  const scale = Math.min(maxSize / bitmap.width, maxSize / bitmap.height, 1);
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.7);
}
