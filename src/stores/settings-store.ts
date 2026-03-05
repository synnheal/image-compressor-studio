import { create } from "zustand";
import type { ImageFormat, CropAspectRatio, CropRect } from "@/types/image";

export interface Preset {
  id: string;
  label: string;
  format: ImageFormat;
  quality: number;
}

export const PRESETS: Preset[] = [
  { id: "webp-balanced", label: "webpBalanced", format: "webp", quality: 0.8 },
  { id: "webp-max", label: "webpMax", format: "webp", quality: 0.6 },
  { id: "avif-high", label: "avifHigh", format: "avif", quality: 0.5 },
  { id: "lossless-png", label: "losslessPng", format: "png", quality: 1 },
];

interface SettingsState {
  format: ImageFormat;
  quality: number;
  resizeEnabled: boolean;
  resizeWidth: number;
  resizeHeight: number;
  keepRatio: boolean;
  cropEnabled: boolean;
  cropAspectRatio: CropAspectRatio;
  cropRect: CropRect | null;

  setFormat: (format: ImageFormat) => void;
  setQuality: (quality: number) => void;
  setResizeEnabled: (enabled: boolean) => void;
  setResizeWidth: (width: number) => void;
  setResizeHeight: (height: number) => void;
  setKeepRatio: (keepRatio: boolean) => void;
  setCropEnabled: (enabled: boolean) => void;
  setCropAspectRatio: (ratio: CropAspectRatio) => void;
  setCropRect: (rect: CropRect | null) => void;
  applyPreset: (preset: Preset) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  format: "webp",
  quality: 0.8,
  resizeEnabled: false,
  resizeWidth: 1920,
  resizeHeight: 1080,
  keepRatio: true,
  cropEnabled: false,
  cropAspectRatio: "free",
  cropRect: null,

  setFormat: (format) => set({ format }),
  setQuality: (quality) => set({ quality }),
  setResizeEnabled: (resizeEnabled) => set({ resizeEnabled }),
  setResizeWidth: (resizeWidth) => set({ resizeWidth }),
  setResizeHeight: (resizeHeight) => set({ resizeHeight }),
  setKeepRatio: (keepRatio) => set({ keepRatio }),
  setCropEnabled: (cropEnabled) => set({ cropEnabled }),
  setCropAspectRatio: (cropAspectRatio) => set({ cropAspectRatio }),
  setCropRect: (cropRect) => set({ cropRect }),
  applyPreset: (preset) =>
    set({ format: preset.format, quality: preset.quality }),
}));
