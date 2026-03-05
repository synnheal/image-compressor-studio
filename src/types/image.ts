export type ImageFormat = "webp" | "avif" | "jpeg" | "png";

export type CropAspectRatio = "free" | "1:1" | "16:9" | "4:3";

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TransformOptions {
  resize?: {
    width: number;
    height: number;
    keepRatio: boolean;
  };
  crop?: CropRect;
}

export interface EncodeOptions {
  format: ImageFormat;
  quality: number; // 0-1
}

export interface ImageItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  width: number;
  height: number;
  thumbnailUrl: string;
  bitmap?: ImageBitmap;
}

export interface ProcessedImage {
  id: string;
  sourceId: string;
  blob: Blob;
  format: ImageFormat;
  size: number;
  width: number;
  height: number;
  previewUrl: string;
}
