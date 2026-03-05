"use client";

import { useRef, useState, useCallback, useEffect, type MouseEvent } from "react";
import { useSettingsStore } from "@/stores/settings-store";
import type { CropRect, CropAspectRatio } from "@/types/image";
import { cn } from "@/lib/utils";

interface CropperProps {
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
}

const ASPECT_RATIOS: Record<CropAspectRatio, number | null> = {
  free: null,
  "1:1": 1,
  "16:9": 16 / 9,
  "4:3": 4 / 3,
};

export function Cropper({ imageUrl, imageWidth, imageHeight }: CropperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { cropAspectRatio, setCropRect } = useSettingsStore();
  const ratio = ASPECT_RATIOS[cropAspectRatio];

  const [rect, setRect] = useState<CropRect>({
    x: imageWidth * 0.1,
    y: imageHeight * 0.1,
    width: imageWidth * 0.8,
    height: imageHeight * 0.8,
  });

  const [dragging, setDragging] = useState<
    null | "move" | "nw" | "ne" | "sw" | "se"
  >(null);
  const dragStart = useRef({ x: 0, y: 0, rect: { ...rect } });

  useEffect(() => {
    if (ratio) {
      const w = Math.min(imageWidth * 0.8, imageHeight * 0.8 * ratio);
      const h = w / ratio;
      setRect({
        x: (imageWidth - w) / 2,
        y: (imageHeight - h) / 2,
        width: w,
        height: h,
      });
    }
  }, [ratio, imageWidth, imageHeight]);

  useEffect(() => {
    setCropRect({
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    });
  }, [rect, setCropRect]);

  const getScale = useCallback(() => {
    if (!containerRef.current) return 1;
    return containerRef.current.clientWidth / imageWidth;
  }, [imageWidth]);

  const handleMouseDown = useCallback(
    (e: MouseEvent, handle: typeof dragging) => {
      e.preventDefault();
      e.stopPropagation();
      setDragging(handle);
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        rect: { ...rect },
      };
    },
    [rect]
  );

  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: globalThis.MouseEvent) => {
      const scale = getScale();
      const dx = (e.clientX - dragStart.current.x) / scale;
      const dy = (e.clientY - dragStart.current.y) / scale;
      const sr = dragStart.current.rect;

      let newRect = { ...sr };

      if (dragging === "move") {
        newRect.x = Math.max(0, Math.min(sr.x + dx, imageWidth - sr.width));
        newRect.y = Math.max(0, Math.min(sr.y + dy, imageHeight - sr.height));
      } else {
        if (dragging.includes("w")) {
          const newX = Math.max(0, sr.x + dx);
          newRect.width = sr.width - (newX - sr.x);
          newRect.x = newX;
        }
        if (dragging.includes("e")) {
          newRect.width = Math.min(sr.width + dx, imageWidth - sr.x);
        }
        if (dragging.includes("n")) {
          const newY = Math.max(0, sr.y + dy);
          newRect.height = sr.height - (newY - sr.y);
          newRect.y = newY;
        }
        if (dragging.includes("s")) {
          newRect.height = Math.min(sr.height + dy, imageHeight - sr.y);
        }

        if (ratio) {
          newRect.height = newRect.width / ratio;
        }

        newRect.width = Math.max(20, newRect.width);
        newRect.height = Math.max(20, newRect.height);
      }

      setRect(newRect);
    };

    const handleMouseUp = () => setDragging(null);

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging, getScale, imageWidth, imageHeight, ratio]);

  const scale = containerRef.current
    ? containerRef.current.clientWidth / imageWidth
    : 1;

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `${imageWidth}/${imageHeight}` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt="Crop preview"
        className="absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />

      {/* Overlay */}
      <div className="absolute inset-0" style={{ pointerEvents: "none" }}>
        <div
          className="absolute bg-black/50"
          style={{
            top: 0,
            left: 0,
            right: 0,
            height: rect.y * scale,
          }}
        />
        <div
          className="absolute bg-black/50"
          style={{
            top: (rect.y + rect.height) * scale,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        />
        <div
          className="absolute bg-black/50"
          style={{
            top: rect.y * scale,
            left: 0,
            width: rect.x * scale,
            height: rect.height * scale,
          }}
        />
        <div
          className="absolute bg-black/50"
          style={{
            top: rect.y * scale,
            left: (rect.x + rect.width) * scale,
            right: 0,
            height: rect.height * scale,
          }}
        />
      </div>

      {/* Crop area */}
      <div
        className="absolute cursor-move border-2 border-white"
        style={{
          left: rect.x * scale,
          top: rect.y * scale,
          width: rect.width * scale,
          height: rect.height * scale,
        }}
        onMouseDown={(e) => handleMouseDown(e, "move")}
      >
        {/* Grid lines */}
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="border border-white/20" />
          ))}
        </div>

        {/* Handles */}
        {(["nw", "ne", "sw", "se"] as const).map((handle) => (
          <div
            key={handle}
            className={cn(
              "absolute h-3 w-3 border-2 border-white bg-primary",
              handle.includes("n") ? "-top-1.5" : "-bottom-1.5",
              handle.includes("w") ? "-left-1.5" : "-right-1.5",
              handle === "nw" && "cursor-nw-resize",
              handle === "ne" && "cursor-ne-resize",
              handle === "sw" && "cursor-sw-resize",
              handle === "se" && "cursor-se-resize"
            )}
            onMouseDown={(e) => handleMouseDown(e, handle)}
          />
        ))}
      </div>
    </div>
  );
}
