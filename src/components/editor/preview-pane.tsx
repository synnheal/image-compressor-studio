"use client";

import { useImagePreview } from "@/hooks/useImagePreview";
import { useTranslations } from "next-intl";
import { formatBytes } from "@/lib/utils/bytes";
import { useUIStore } from "@/stores/ui-store";
import { BeforeAfterSlider } from "@/components/compare/before-after-slider";
import { SideBySideCompare } from "@/components/compare/side-by-side-compare";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, Columns2, ImageIcon } from "lucide-react";
import Image from "next/image";

export function PreviewPane() {
  const t = useTranslations("studio");
  const tc = useTranslations("compare");
  const { activeImage, activeProcessed, savings } = useImagePreview();
  const compareMode = useUIStore((s) => s.compareMode);
  const setCompareMode = useUIStore((s) => s.setCompareMode);

  if (!activeImage) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
        <ImageIcon className="h-12 w-12 opacity-30" />
        <p className="text-sm">{t("noImages")}</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Compare mode toggle */}
      {activeProcessed && (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={compareMode === "slider" ? "default" : "outline"}
            onClick={() => setCompareMode("slider")}
            className="text-xs"
          >
            <SlidersHorizontal className="mr-1 h-3.5 w-3.5" />
            {tc("slider")}
          </Button>
          <Button
            size="sm"
            variant={compareMode === "side-by-side" ? "default" : "outline"}
            onClick={() => setCompareMode("side-by-side")}
            className="text-xs"
          >
            <Columns2 className="mr-1 h-3.5 w-3.5" />
            {tc("sideBySide")}
          </Button>

          {savings && (
            <div className="ml-auto text-xs">
              <span
                className={
                  savings.savedPercent > 0
                    ? "font-semibold text-green-600 dark:text-green-400"
                    : "text-muted-foreground"
                }
              >
                {tc("saved", {
                  percent: savings.savedPercent,
                  originalSize: formatBytes(savings.originalSize),
                  newSize: formatBytes(savings.outputSize),
                })}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Preview area */}
      <div className="relative flex-1 overflow-hidden rounded-lg border bg-muted/30">
        {activeProcessed ? (
          compareMode === "slider" ? (
            <BeforeAfterSlider
              beforeSrc={activeImage.thumbnailUrl}
              afterSrc={activeProcessed.previewUrl}
              beforeLabel={tc("original")}
              afterLabel={tc("compressed")}
            />
          ) : (
            <SideBySideCompare
              original={activeImage}
              processed={activeProcessed}
            />
          )
        ) : (
          <div className="relative h-full w-full">
            <Image
              src={activeImage.thumbnailUrl}
              alt={activeImage.name}
              fill
              className="object-contain"
              unoptimized
            />
          </div>
        )}
      </div>

      {/* Info bar */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>{activeImage.name}</span>
        <span>
          {activeImage.width}x{activeImage.height}
        </span>
        <span>{formatBytes(activeImage.originalSize)}</span>
        {activeProcessed && (
          <>
            <span className="text-muted-foreground/50">&rarr;</span>
            <span>
              {activeProcessed.width}x{activeProcessed.height}
            </span>
            <span className="font-medium text-green-600 dark:text-green-400">
              {formatBytes(activeProcessed.size)}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
