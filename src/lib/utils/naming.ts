import type { ImageFormat } from "@/types/image";

const EXT_MAP: Record<ImageFormat, string> = {
  webp: ".webp",
  avif: ".avif",
  jpeg: ".jpg",
  png: ".png",
};

export function getOutputName(originalName: string, format: ImageFormat): string {
  const baseName = originalName.replace(/\.[^.]+$/, "");
  return `${baseName}${EXT_MAP[format]}`;
}
