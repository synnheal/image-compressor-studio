"use client";

import { useMemo } from "react";
import { useImagesStore } from "@/stores/images-store";
import { useUIStore } from "@/stores/ui-store";
import { estimateSavings } from "@/lib/image/estimate";

export function useImagePreview() {
  const images = useImagesStore((s) => s.images);
  const processedImages = useImagesStore((s) => s.processedImages);
  const activeImageId = useUIStore((s) => s.activeImageId);

  const activeImage = useMemo(
    () => images.find((i) => i.id === activeImageId) ?? null,
    [images, activeImageId]
  );

  const activeProcessed = useMemo(
    () => (activeImageId ? processedImages.get(activeImageId) ?? null : null),
    [processedImages, activeImageId]
  );

  const savings = useMemo(() => {
    if (!activeImage || !activeProcessed) return null;
    return estimateSavings(activeImage.originalSize, activeProcessed.size);
  }, [activeImage, activeProcessed]);

  return { activeImage, activeProcessed, savings };
}
