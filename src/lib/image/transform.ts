import type { TransformOptions } from "@/types/image";

export function transformImage(
  bitmap: ImageBitmap,
  options: TransformOptions
): HTMLCanvasElement {
  let sx = 0;
  let sy = 0;
  let sw = bitmap.width;
  let sh = bitmap.height;

  if (options.crop) {
    sx = options.crop.x;
    sy = options.crop.y;
    sw = options.crop.width;
    sh = options.crop.height;
  }

  let dw = sw;
  let dh = sh;

  if (options.resize) {
    if (options.resize.keepRatio) {
      const ratio = Math.min(
        options.resize.width / sw,
        options.resize.height / sh
      );
      dw = Math.round(sw * ratio);
      dh = Math.round(sh * ratio);
    } else {
      dw = options.resize.width;
      dh = options.resize.height;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, dw, dh);
  return canvas;
}
