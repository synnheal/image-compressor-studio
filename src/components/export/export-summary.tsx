"use client";

import { useTranslations } from "next-intl";
import { useImagesStore } from "@/stores/images-store";
import { aggregateSavings, estimateSavings } from "@/lib/image/estimate";
import { formatBytes } from "@/lib/utils/bytes";
import { ArrowDown } from "lucide-react";

export function ExportSummary() {
  const t = useTranslations("compare");
  const images = useImagesStore((s) => s.images);
  const processedImages = useImagesStore((s) => s.processedImages);

  if (processedImages.size === 0) return null;

  const estimates = images
    .map((img) => {
      const p = processedImages.get(img.id);
      if (!p) return null;
      return estimateSavings(img.originalSize, p.size);
    })
    .filter(Boolean) as ReturnType<typeof estimateSavings>[];

  if (estimates.length === 0) return null;

  const total = aggregateSavings(estimates);

  return (
    <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 dark:bg-green-950/30">
      <ArrowDown className="h-4 w-4 text-green-600 dark:text-green-400" />
      <span className="text-xs font-medium text-green-700 dark:text-green-300">
        {t("totalSaved", {
          percent: total.savedPercent,
          size: formatBytes(total.savedBytes),
        })}
      </span>
      <span className="ml-auto text-[10px] text-green-600/70 dark:text-green-400/70">
        {formatBytes(total.originalSize)} &rarr; {formatBytes(total.outputSize)}
      </span>
    </div>
  );
}
