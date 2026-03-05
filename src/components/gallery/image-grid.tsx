"use client";

import { useImagesStore } from "@/stores/images-store";
import { ImageCard } from "./image-card";
import { FileDropZone } from "@/components/drop-zone/file-drop-zone";

export function ImageGrid() {
  const images = useImagesStore((s) => s.images);

  if (images.length === 0) {
    return <FileDropZone compact className="h-full" />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        {images.map((image) => (
          <ImageCard key={image.id} image={image} />
        ))}
      </div>
      <FileDropZone compact className="mt-1" />
    </div>
  );
}
