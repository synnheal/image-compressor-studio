"use client";

import { useTranslations } from "next-intl";
import { useSettingsStore, PRESETS } from "@/stores/settings-store";
import { isAvifSupported } from "@/lib/image/encode";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import type { ImageFormat, CropAspectRatio } from "@/types/image";
import { useEffect, useState } from "react";

export function SettingsPanel() {
  const t = useTranslations("settings");
  const tp = useTranslations("presets");
  const {
    format,
    quality,
    resizeEnabled,
    resizeWidth,
    resizeHeight,
    keepRatio,
    cropEnabled,
    cropAspectRatio,
    setFormat,
    setQuality,
    setResizeEnabled,
    setResizeWidth,
    setResizeHeight,
    setKeepRatio,
    setCropEnabled,
    setCropAspectRatio,
    applyPreset,
  } = useSettingsStore();

  const [avifOk, setAvifOk] = useState(false);

  useEffect(() => {
    isAvifSupported().then(setAvifOk);
  }, []);

  const formats: { value: ImageFormat; label: string; disabled?: boolean }[] = [
    { value: "webp", label: "WebP" },
    { value: "avif", label: "AVIF", disabled: !avifOk },
    { value: "jpeg", label: "JPEG" },
    { value: "png", label: "PNG" },
  ];

  const aspectRatios: { value: CropAspectRatio; label: string }[] = [
    { value: "free", label: t("free") },
    { value: "1:1", label: "1:1" },
    { value: "16:9", label: "16:9" },
    { value: "4:3", label: "4:3" },
  ];

  const resizePresets = [1920, 1280, 1024, 800];

  return (
    <div className="flex flex-col gap-5">
      {/* Format */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("format")}
        </Label>
        <div className="grid grid-cols-2 gap-1.5">
          {formats.map((f) => (
            <Button
              key={f.value}
              size="sm"
              variant={format === f.value ? "default" : "outline"}
              disabled={f.disabled}
              onClick={() => setFormat(f.value)}
              className="text-xs"
            >
              {f.label}
              {f.disabled && (
                <span className="ml-1 text-[9px] opacity-60">N/A</span>
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Quality */}
      {format !== "png" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("quality")}
            </Label>
            <span className="text-xs font-mono text-muted-foreground">
              {Math.round(quality * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(parseFloat(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
      )}

      <Separator />

      {/* Presets */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("presets")}
        </Label>
        <div className="flex flex-col gap-1">
          {PRESETS.map((preset) => (
            <Button
              key={preset.id}
              size="sm"
              variant="ghost"
              className="justify-start text-xs"
              disabled={preset.format === "avif" && !avifOk}
              onClick={() => applyPreset(preset)}
            >
              {tp(preset.label)}
              <span className="ml-auto text-[10px] text-muted-foreground">
                {preset.format.toUpperCase()} q={Math.round(preset.quality * 100)}%
              </span>
            </Button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Resize */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("resize")}
          </Label>
          <Switch checked={resizeEnabled} onCheckedChange={setResizeEnabled} />
        </div>
        {resizeEnabled && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-[10px] text-muted-foreground">
                  {t("width")}
                </Label>
                <Input
                  type="number"
                  value={resizeWidth}
                  onChange={(e) => setResizeWidth(Number(e.target.value))}
                  className="h-8 text-xs"
                />
              </div>
              <div>
                <Label className="text-[10px] text-muted-foreground">
                  {t("height")}
                </Label>
                <Input
                  type="number"
                  value={resizeHeight}
                  onChange={(e) => setResizeHeight(Number(e.target.value))}
                  className="h-8 text-xs"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={keepRatio} onCheckedChange={setKeepRatio} />
              <Label className="text-xs">{t("keepRatio")}</Label>
            </div>
            <div className="flex flex-wrap gap-1">
              {resizePresets.map((w) => (
                <Button
                  key={w}
                  size="sm"
                  variant="outline"
                  className="h-6 text-[10px]"
                  onClick={() => {
                    setResizeWidth(w);
                    setResizeHeight(Math.round((w * 9) / 16));
                  }}
                >
                  {w}w
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      <Separator />

      {/* Crop */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("crop")}
          </Label>
          <Switch checked={cropEnabled} onCheckedChange={setCropEnabled} />
        </div>
        {cropEnabled && (
          <div className="space-y-2">
            <Label className="text-[10px] text-muted-foreground">
              {t("aspectRatio")}
            </Label>
            <div className="grid grid-cols-2 gap-1.5">
              {aspectRatios.map((ar) => (
                <Button
                  key={ar.value}
                  size="sm"
                  variant={cropAspectRatio === ar.value ? "default" : "outline"}
                  onClick={() => setCropAspectRatio(ar.value)}
                  className="text-xs"
                >
                  {ar.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
