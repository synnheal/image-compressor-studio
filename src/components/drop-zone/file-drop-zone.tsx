"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { useDropZone } from "@/hooks/useDropZone";
import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";

interface FileDropZoneProps {
  compact?: boolean;
  className?: string;
}

export function FileDropZone({ compact = false, className }: FileDropZoneProps) {
  const t = useTranslations("home");
  const inputRef = useRef<HTMLInputElement>(null);
  const { isDragging, handleDragOver, handleDragLeave, handleDrop, handleFileInput } =
    useDropZone();

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "relative cursor-pointer rounded-xl border-2 border-dashed transition-colors",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
        compact ? "p-6" : "p-12",
        className
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        className="hidden"
        onChange={(e) => handleFileInput(e.target.files)}
      />
      <div className={cn("flex flex-col items-center gap-3 text-center", compact && "gap-2")}>
        <div className={cn(
          "rounded-full bg-muted p-3",
          isDragging && "bg-primary/10"
        )}>
          <Upload className={cn("h-6 w-6 text-muted-foreground", isDragging && "text-primary")} />
        </div>
        {!compact && (
          <>
            <p className="text-lg font-medium">{t("dropHere")}</p>
            <p className="text-sm text-muted-foreground">
              {t("or")}{" "}
              <span className="text-primary underline">{t("browse")}</span>
            </p>
          </>
        )}
        {compact && (
          <p className="text-sm text-muted-foreground">{t("dropHere")}</p>
        )}
        <p className="text-xs text-muted-foreground/70">{t("supportedFormats")}</p>
      </div>
    </div>
  );
}
