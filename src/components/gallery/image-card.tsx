"use client";

import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/utils/bytes";
import { useImagesStore } from "@/stores/images-store";
import { useUIStore } from "@/stores/ui-store";
import type { ImageItem } from "@/types/image";
import { Check, X, Loader2, AlertCircle } from "lucide-react";
import Image from "next/image";

interface ImageCardProps {
  image: ImageItem;
}

export function ImageCard({ image }: ImageCardProps) {
  const selectedIds = useImagesStore((s) => s.selectedIds);
  const toggleSelect = useImagesStore((s) => s.toggleSelect);
  const removeImage = useImagesStore((s) => s.removeImage);
  const setActiveImageId = useUIStore((s) => s.setActiveImageId);
  const activeImageId = useUIStore((s) => s.activeImageId);
  const jobs = useImagesStore((s) => s.jobs);
  const processedImages = useImagesStore((s) => s.processedImages);

  const isSelected = selectedIds.has(image.id);
  const isActive = activeImageId === image.id;
  const job = jobs.get(image.id);
  const processed = processedImages.get(image.id);

  const savedPercent =
    processed
      ? Math.round((1 - processed.size / image.originalSize) * 100)
      : null;

  return (
    <div
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-lg border bg-card transition-all hover:shadow-md",
        isSelected && "ring-2 ring-primary",
        isActive && "ring-2 ring-primary shadow-lg"
      )}
      onClick={() => setActiveImageId(image.id)}
    >
      <div
        className="absolute top-1.5 left-1.5 z-10"
        onClick={(e) => {
          e.stopPropagation();
          toggleSelect(image.id);
        }}
      >
        <div
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-md border transition-colors",
            isSelected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-muted-foreground/30 bg-background/80 opacity-0 group-hover:opacity-100"
          )}
        >
          {isSelected && <Check className="h-3 w-3" />}
        </div>
      </div>

      <button
        className="absolute top-1.5 right-1.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-background/80 opacity-0 transition-opacity hover:bg-destructive hover:text-destructive-foreground group-hover:opacity-100"
        onClick={(e) => {
          e.stopPropagation();
          removeImage(image.id);
        }}
      >
        <X className="h-3 w-3" />
      </button>

      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={image.thumbnailUrl}
          alt={image.name}
          fill
          className="object-cover"
          unoptimized
        />
        {job?.status === "processing" && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}
        {job?.status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center bg-destructive/20">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
        )}
        {savedPercent !== null && savedPercent > 0 && job?.status === "done" && (
          <div className="absolute bottom-1 right-1 rounded bg-green-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
            -{savedPercent}%
          </div>
        )}
      </div>

      <div className="p-2">
        <p className="truncate text-xs font-medium" title={image.name}>
          {image.name}
        </p>
        <p className="text-[10px] text-muted-foreground">
          {image.width}x{image.height} &middot; {formatBytes(image.originalSize)}
        </p>
      </div>
    </div>
  );
}
