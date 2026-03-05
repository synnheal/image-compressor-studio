"use client";

import { useCallback, useRef, useState } from "react";
import { useImagesStore } from "@/stores/images-store";
import { useSettingsStore } from "@/stores/settings-store";
import { transformImage } from "@/lib/image/transform";
import { encodeCanvas } from "@/lib/image/encode";
import type { ProcessedImage, TransformOptions } from "@/types/image";
import { v4 as uuidv4 } from "uuid";

const CONCURRENCY = 3;

export function useBatchQueue() {
  const [isProcessing, setIsProcessing] = useState(false);
  const abortRef = useRef(false);

  const processAll = useCallback(async () => {
    const { images, setProcessedImage, setJobStatus } =
      useImagesStore.getState();
    const { format, quality, resizeEnabled, resizeWidth, resizeHeight, keepRatio, cropEnabled, cropRect } =
      useSettingsStore.getState();

    if (images.length === 0) return;

    setIsProcessing(true);
    abortRef.current = false;

    const transformOptions: TransformOptions = {};
    if (resizeEnabled) {
      transformOptions.resize = {
        width: resizeWidth,
        height: resizeHeight,
        keepRatio,
      };
    }
    if (cropEnabled && cropRect) {
      transformOptions.crop = cropRect;
    }

    const queue = [...images];
    const processing = new Set<string>();

    const processOne = async () => {
      while (queue.length > 0 && !abortRef.current) {
        const image = queue.shift()!;
        if (!image.bitmap) continue;

        processing.add(image.id);
        setJobStatus(image.id, "processing");

        try {
          const canvas = transformImage(image.bitmap, transformOptions);
          const blob = await encodeCanvas(canvas, format, quality);
          const previewUrl = URL.createObjectURL(blob);

          const processed: ProcessedImage = {
            id: uuidv4(),
            sourceId: image.id,
            blob,
            format,
            size: blob.size,
            width: canvas.width,
            height: canvas.height,
            previewUrl,
          };

          setProcessedImage(image.id, processed);
          setJobStatus(image.id, "done");
        } catch (err) {
          setJobStatus(
            image.id,
            "error",
            err instanceof Error ? err.message : "Unknown error"
          );
        } finally {
          processing.delete(image.id);
        }
      }
    };

    const workers = Array.from(
      { length: Math.min(CONCURRENCY, images.length) },
      () => processOne()
    );
    await Promise.all(workers);

    setIsProcessing(false);
  }, []);

  const processSelected = useCallback(async () => {
    const { images, selectedIds, setProcessedImage, setJobStatus } =
      useImagesStore.getState();
    const { format, quality, resizeEnabled, resizeWidth, resizeHeight, keepRatio, cropEnabled, cropRect } =
      useSettingsStore.getState();

    const selected = images.filter((i) => selectedIds.has(i.id));
    if (selected.length === 0) return;

    setIsProcessing(true);
    abortRef.current = false;

    const transformOptions: TransformOptions = {};
    if (resizeEnabled) {
      transformOptions.resize = {
        width: resizeWidth,
        height: resizeHeight,
        keepRatio,
      };
    }
    if (cropEnabled && cropRect) {
      transformOptions.crop = cropRect;
    }

    const queue = [...selected];

    const processOne = async () => {
      while (queue.length > 0 && !abortRef.current) {
        const image = queue.shift()!;
        if (!image.bitmap) continue;

        setJobStatus(image.id, "processing");

        try {
          const canvas = transformImage(image.bitmap, transformOptions);
          const blob = await encodeCanvas(canvas, format, quality);
          const previewUrl = URL.createObjectURL(blob);

          const processed: ProcessedImage = {
            id: uuidv4(),
            sourceId: image.id,
            blob,
            format,
            size: blob.size,
            width: canvas.width,
            height: canvas.height,
            previewUrl,
          };

          setProcessedImage(image.id, processed);
          setJobStatus(image.id, "done");
        } catch (err) {
          setJobStatus(
            image.id,
            "error",
            err instanceof Error ? err.message : "Unknown error"
          );
        }
      }
    };

    const workers = Array.from(
      { length: Math.min(CONCURRENCY, selected.length) },
      () => processOne()
    );
    await Promise.all(workers);

    setIsProcessing(false);
  }, []);

  const abort = useCallback(() => {
    abortRef.current = true;
  }, []);

  return { isProcessing, processAll, processSelected, abort };
}
