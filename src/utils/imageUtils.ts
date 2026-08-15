export type PhotoSource = HTMLImageElement | HTMLCanvasElement;

const MAX_FILE_SIZE_MB = 20;
const MAX_SOURCE_DIMENSION = 2400;
const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/heic", "image/heif", "image/webp"];

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageFile(file: File): ValidationResult {
  const isAcceptedType =
    ACCEPTED_TYPES.includes(file.type) || /\.(jpe?g|png|heic|heif|webp)$/i.test(file.name);

  if (!isAcceptedType) {
    return { valid: false, error: "Please upload a JPG, PNG, or supported HEIC image." };
  }

  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > MAX_FILE_SIZE_MB) {
    return { valid: false, error: "That image is too large. Please choose a smaller image." };
  }

  return { valid: true };
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Please upload a JPG, PNG, or supported HEIC image."));
    };
    img.src = url;
  });
}

/**
 * Downscales very large source photos to a sane working resolution so
 * cropping/zoom interactions and canvas export stay fast, without visibly
 * softening the final 1080x1350 output.
 */
export function prepareWorkingImage(img: HTMLImageElement): PhotoSource {
  const { naturalWidth: w, naturalHeight: h } = img;
  if (Math.max(w, h) <= MAX_SOURCE_DIMENSION) {
    return img;
  }

  const scale = MAX_SOURCE_DIMENSION / Math.max(w, h);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return img;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function getSourceDimensions(source: PhotoSource): { width: number; height: number } {
  if (source instanceof HTMLImageElement) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }
  return { width: source.width, height: source.height };
}

export interface PhotoTransform {
  zoom: number; // 1 = tightest cover fit, up to 3 = zoomed in
  panX: number; // -1..1, negative = pan left, positive = pan right
  panY: number; // -1..1, negative = pan up, positive = pan down
}

export const DEFAULT_TRANSFORM: PhotoTransform = { zoom: 1, panX: 0, panY: 0 };

export interface CropRect {
  sx: number;
  sy: number;
  sWidth: number;
  sHeight: number;
}

/**
 * Computes the source-space crop rectangle for a given target box aspect
 * ratio and user zoom/pan, always fully covering the box (no letterboxing).
 * Shared by both the live preview and the final canvas export so what you
 * see is exactly what gets rendered.
 */
export function computeCropRect(
  source: PhotoSource,
  boxWidth: number,
  boxHeight: number,
  transform: PhotoTransform,
): CropRect {
  const { width: imgW, height: imgH } = getSourceDimensions(source);
  const boxAspect = boxWidth / boxHeight;
  const imgAspect = imgW / imgH;

  let baseCropW: number;
  let baseCropH: number;
  if (imgAspect > boxAspect) {
    baseCropH = imgH;
    baseCropW = imgH * boxAspect;
  } else {
    baseCropW = imgW;
    baseCropH = imgW / boxAspect;
  }

  const zoom = Math.min(Math.max(transform.zoom, 1), 3);
  const cropW = baseCropW / zoom;
  const cropH = baseCropH / zoom;

  const maxShiftX = (imgW - cropW) / 2;
  const maxShiftY = (imgH - cropH) / 2;

  const panX = Math.min(Math.max(transform.panX, -1), 1);
  const panY = Math.min(Math.max(transform.panY, -1), 1);

  const sx = Math.min(Math.max((imgW - cropW) / 2 + panX * maxShiftX, 0), imgW - cropW);
  const sy = Math.min(Math.max((imgH - cropH) / 2 + panY * maxShiftY, 0), imgH - cropH);

  return { sx, sy, sWidth: cropW, sHeight: cropH };
}
