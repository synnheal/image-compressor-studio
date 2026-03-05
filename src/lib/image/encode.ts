import type { ImageFormat } from "@/types/image";

const MIME_MAP: Record<ImageFormat, string> = {
  webp: "image/webp",
  avif: "image/avif",
  jpeg: "image/jpeg",
  png: "image/png",
};

export function encodeCanvas(
  canvas: HTMLCanvasElement,
  format: ImageFormat,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const mime = MIME_MAP[format];
    const q = format === "png" ? undefined : quality;
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Failed to encode as ${format}`));
          return;
        }
        resolve(blob);
      },
      mime,
      q
    );
  });
}

let _avifSupported: boolean | null = null;

export async function isAvifSupported(): Promise<boolean> {
  if (_avifSupported !== null) return _avifSupported;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/avif", 0.5);
    });
    _avifSupported = blob !== null && blob.type === "image/avif";
  } catch {
    _avifSupported = false;
  }

  return _avifSupported;
}
