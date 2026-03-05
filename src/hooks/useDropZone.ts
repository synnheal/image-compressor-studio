"use client";

import { useState, useCallback, type DragEvent } from "react";
import { useImagesStore } from "@/stores/images-store";

export function useDropZone() {
  const [isDragging, setIsDragging] = useState(false);
  const addFiles = useImagesStore((s) => s.addFiles);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith("image/")
      );
      if (files.length > 0) {
        await addFiles(files);
      }
    },
    [addFiles]
  );

  const handleFileInput = useCallback(
    async (files: FileList | null) => {
      if (!files) return;
      const imageFiles = Array.from(files).filter((f) =>
        f.type.startsWith("image/")
      );
      if (imageFiles.length > 0) {
        await addFiles(imageFiles);
      }
    },
    [addFiles]
  );

  return {
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileInput,
  };
}
