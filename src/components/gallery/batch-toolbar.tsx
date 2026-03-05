"use client";

import { useTranslations } from "next-intl";
import { useImagesStore } from "@/stores/images-store";
import { useBatchQueue } from "@/hooks/useBatchQueue";
import { Button } from "@/components/ui/button";
import { downloadZip } from "@/lib/utils/zip";
import { getOutputName } from "@/lib/utils/naming";
import { useSettingsStore } from "@/stores/settings-store";
import {
  Wand2,
  Download,
  CheckSquare,
  Square,
  Trash2,
  Loader2,
} from "lucide-react";

export function BatchToolbar() {
  const t = useTranslations("batch");
  const ts = useTranslations("studio");
  const images = useImagesStore((s) => s.images);
  const selectedIds = useImagesStore((s) => s.selectedIds);
  const processedImages = useImagesStore((s) => s.processedImages);
  const selectAll = useImagesStore((s) => s.selectAll);
  const deselectAll = useImagesStore((s) => s.deselectAll);
  const removeSelected = useImagesStore((s) => s.removeSelected);
  const clearAll = useImagesStore((s) => s.clearAll);
  const jobs = useImagesStore((s) => s.jobs);
  const format = useSettingsStore((s) => s.format);

  const { isProcessing, processAll, processSelected } = useBatchQueue();

  const doneCount = Array.from(jobs.values()).filter(
    (j) => j.status === "done"
  ).length;

  const handleDownloadAll = async () => {
    const entries = images
      .map((img) => {
        const p = processedImages.get(img.id);
        if (!p) return null;
        return { name: getOutputName(img.name, p.format), blob: p.blob };
      })
      .filter(Boolean) as { name: string; blob: Blob }[];

    if (entries.length > 0) {
      await downloadZip(entries);
    }
  };

  const handleDownloadSelected = async () => {
    const entries = images
      .filter((img) => selectedIds.has(img.id))
      .map((img) => {
        const p = processedImages.get(img.id);
        if (!p) return null;
        return { name: getOutputName(img.name, p.format), blob: p.blob };
      })
      .filter(Boolean) as { name: string; blob: Blob }[];

    if (entries.length > 0) {
      await downloadZip(entries);
    }
  };

  if (images.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-2">
      <Button
        size="sm"
        variant="ghost"
        onClick={selectedIds.size === images.length ? deselectAll : selectAll}
      >
        {selectedIds.size === images.length ? (
          <Square className="mr-1 h-3.5 w-3.5" />
        ) : (
          <CheckSquare className="mr-1 h-3.5 w-3.5" />
        )}
        <span className="text-xs">
          {selectedIds.size > 0
            ? ts("selected", { count: selectedIds.size })
            : ts("selectAll")}
        </span>
      </Button>

      {selectedIds.size > 0 && (
        <Button size="sm" variant="ghost" onClick={removeSelected}>
          <Trash2 className="mr-1 h-3.5 w-3.5" />
          <span className="text-xs">{ts("removeSelected")}</span>
        </Button>
      )}

      <div className="flex-1" />

      <Button
        size="sm"
        onClick={selectedIds.size > 0 ? processSelected : processAll}
        disabled={isProcessing}
      >
        {isProcessing ? (
          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
        ) : (
          <Wand2 className="mr-1 h-3.5 w-3.5" />
        )}
        <span className="text-xs">
          {isProcessing
            ? t("progress", { done: doneCount, total: images.length })
            : t("convertAll")}
        </span>
      </Button>

      {processedImages.size > 0 && (
        <Button
          size="sm"
          variant="outline"
          onClick={selectedIds.size > 0 ? handleDownloadSelected : handleDownloadAll}
        >
          <Download className="mr-1 h-3.5 w-3.5" />
          <span className="text-xs">
            {selectedIds.size > 0 ? t("downloadSelected") : t("downloadAll")}
          </span>
        </Button>
      )}
    </div>
  );
}
