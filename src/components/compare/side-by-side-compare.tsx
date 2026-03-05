"use client";

import { useTranslations } from "next-intl";
import { formatBytes } from "@/lib/utils/bytes";
import { estimateSavings } from "@/lib/image/estimate";
import type { ImageItem, ProcessedImage } from "@/types/image";
import Image from "next/image";

interface SideBySideCompareProps {
  original: ImageItem;
  processed: ProcessedImage;
}

export function SideBySideCompare({
  original,
  processed,
}: SideBySideCompareProps) {
  const t = useTranslations("compare");
  const savings = estimateSavings(original.originalSize, processed.size);

  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <div className="grid flex-1 grid-cols-2 gap-2">
        <div className="relative overflow-hidden rounded-lg border bg-muted/30">
          <div className="absolute top-2 left-2 z-10 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
            {t("original")}
          </div>
          <Image
            src={original.thumbnailUrl}
            alt="Original"
            fill
            className="object-contain p-1"
            unoptimized
          />
        </div>
        <div className="relative overflow-hidden rounded-lg border bg-muted/30">
          <div className="absolute top-2 left-2 z-10 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
            {t("compressed")}
          </div>
          <Image
            src={processed.previewUrl}
            alt="Compressed"
            fill
            className="object-contain p-1"
            unoptimized
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-xs">
        <div className="flex gap-4">
          <span>
            {original.width}x{original.height} &middot;{" "}
            {formatBytes(original.originalSize)}
          </span>
          <span className="text-muted-foreground">&rarr;</span>
          <span>
            {processed.width}x{processed.height} &middot;{" "}
            {formatBytes(processed.size)}
          </span>
        </div>
        <span
          className={
            savings.savedPercent > 0
              ? "font-bold text-green-600 dark:text-green-400"
              : "text-muted-foreground"
          }
        >
          {savings.savedPercent > 0 ? `-${savings.savedPercent}%` : "0%"}
        </span>
      </div>
    </div>
  );
}
