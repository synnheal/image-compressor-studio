import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import type { ImageItem, ProcessedImage } from "@/types/image";
import type { BatchJob, JobStatus } from "@/types/jobs";
import {
  validateFile,
  decodeImage,
  createThumbnailUrl,
} from "@/lib/image/loader";

interface ImagesState {
  images: ImageItem[];
  processedImages: Map<string, ProcessedImage>;
  selectedIds: Set<string>;
  jobs: Map<string, BatchJob>;

  addFiles: (files: File[]) => Promise<string[]>;
  removeImage: (id: string) => void;
  removeSelected: () => void;
  clearAll: () => void;

  toggleSelect: (id: string) => void;
  selectAll: () => void;
  deselectAll: () => void;

  setProcessedImage: (sourceId: string, processed: ProcessedImage) => void;
  clearProcessed: () => void;

  setJobStatus: (imageId: string, status: JobStatus, error?: string) => void;
  clearJobs: () => void;
}

export const useImagesStore = create<ImagesState>((set, get) => ({
  images: [],
  processedImages: new Map(),
  selectedIds: new Set(),
  jobs: new Map(),

  addFiles: async (files: File[]) => {
    const errors: string[] = [];
    const newImages: ImageItem[] = [];

    for (const file of files) {
      const validationError = validateFile(file);
      if (validationError) {
        errors.push(validationError);
        continue;
      }

      try {
        const { bitmap, width, height } = await decodeImage(file);
        const thumbnailUrl = createThumbnailUrl(bitmap);
        const id = uuidv4();

        newImages.push({
          id,
          file,
          name: file.name,
          originalSize: file.size,
          width,
          height,
          thumbnailUrl,
          bitmap,
        });
      } catch {
        errors.push(`decodeFailed:${file.name}`);
      }
    }

    if (newImages.length > 0) {
      set((state) => ({ images: [...state.images, ...newImages] }));
    }

    return errors;
  },

  removeImage: (id: string) => {
    set((state) => {
      const img = state.images.find((i) => i.id === id);
      if (img?.bitmap) img.bitmap.close();

      const processedImages = new Map(state.processedImages);
      const processed = processedImages.get(id);
      if (processed) {
        URL.revokeObjectURL(processed.previewUrl);
        processedImages.delete(id);
      }

      const selectedIds = new Set(state.selectedIds);
      selectedIds.delete(id);

      const jobs = new Map(state.jobs);
      jobs.delete(id);

      return {
        images: state.images.filter((i) => i.id !== id),
        processedImages,
        selectedIds,
        jobs,
      };
    });
  },

  removeSelected: () => {
    const { selectedIds, removeImage } = get();
    selectedIds.forEach((id) => removeImage(id));
  },

  clearAll: () => {
    const state = get();
    state.images.forEach((img) => img.bitmap?.close());
    state.processedImages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    set({
      images: [],
      processedImages: new Map(),
      selectedIds: new Set(),
      jobs: new Map(),
    });
  },

  toggleSelect: (id: string) => {
    set((state) => {
      const selectedIds = new Set(state.selectedIds);
      if (selectedIds.has(id)) {
        selectedIds.delete(id);
      } else {
        selectedIds.add(id);
      }
      return { selectedIds };
    });
  },

  selectAll: () => {
    set((state) => ({
      selectedIds: new Set(state.images.map((i) => i.id)),
    }));
  },

  deselectAll: () => {
    set({ selectedIds: new Set() });
  },

  setProcessedImage: (sourceId: string, processed: ProcessedImage) => {
    set((state) => {
      const processedImages = new Map(state.processedImages);
      const old = processedImages.get(sourceId);
      if (old) URL.revokeObjectURL(old.previewUrl);
      processedImages.set(sourceId, processed);
      return { processedImages };
    });
  },

  clearProcessed: () => {
    set((state) => {
      state.processedImages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      return { processedImages: new Map(), jobs: new Map() };
    });
  },

  setJobStatus: (imageId: string, status: JobStatus, error?: string) => {
    set((state) => {
      const jobs = new Map(state.jobs);
      const existing = jobs.get(imageId);
      jobs.set(imageId, {
        id: existing?.id ?? imageId,
        imageId,
        status,
        progress: status === "done" ? 100 : status === "processing" ? 50 : 0,
        error,
      });
      return { jobs };
    });
  },

  clearJobs: () => {
    set({ jobs: new Map() });
  },
}));
