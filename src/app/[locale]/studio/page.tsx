"use client";

import { useTranslations } from "next-intl";
import { Header } from "@/components/layout/header";
import { GlobalDropZone } from "@/components/drop-zone/global-drop-zone";
import { ImageGrid } from "@/components/gallery/image-grid";
import { BatchToolbar } from "@/components/gallery/batch-toolbar";
import { PreviewPane } from "@/components/editor/preview-pane";
import { SettingsPanel } from "@/components/editor/settings-panel";
import { ExportSummary } from "@/components/export/export-summary";
import { Cropper } from "@/components/editor/cropper";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useImagePreview } from "@/hooks/useImagePreview";
import { useSettingsStore } from "@/stores/settings-store";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function StudioPage() {
  const t = useTranslations("studio");
  useKeyboardShortcuts();
  const { activeImage } = useImagePreview();
  const cropEnabled = useSettingsStore((s) => s.cropEnabled);

  return (
    <GlobalDropZone>
      <div className="flex h-screen flex-col">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Gallery */}
          <div className="flex w-72 flex-col border-r bg-card/50 lg:w-80">
            <div className="border-b px-3 py-2">
              <h2 className="text-sm font-semibold">{t("gallery")}</h2>
            </div>
            <div className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-2">
                  <ImageGrid />
                </div>
              </ScrollArea>
            </div>
            <div className="border-t p-2">
              <BatchToolbar />
            </div>
          </div>

          {/* Center: Preview */}
          <div className="flex flex-1 flex-col">
            <div className="border-b px-3 py-2">
              <h2 className="text-sm font-semibold">{t("preview")}</h2>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              {cropEnabled && activeImage?.bitmap ? (
                <Cropper
                  imageUrl={activeImage.thumbnailUrl}
                  imageWidth={activeImage.width}
                  imageHeight={activeImage.height}
                />
              ) : (
                <PreviewPane />
              )}
            </div>
            <div className="border-t p-2">
              <ExportSummary />
            </div>
          </div>

          {/* Right: Settings */}
          <div className="flex w-64 flex-col border-l bg-card/50 lg:w-72">
            <div className="border-b px-3 py-2">
              <h2 className="text-sm font-semibold">{t("settings")}</h2>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-3">
                <SettingsPanel />
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </GlobalDropZone>
  );
}
