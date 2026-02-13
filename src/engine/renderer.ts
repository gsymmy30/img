import {
  AdjustmentValues,
  FilterPreset,
  CropState,
  TransformState,
  EffectsState,
  TextLayer,
} from '@/lib/types';
import { DEFAULT_ADJUSTMENTS, DEFAULT_CURVE_POINTS } from '@/lib/constants';
import { clamp } from '@/lib/utils';
import { applyAdjustments } from './adjustments';
import {
  applyHSL,
  applyCurve,
  applySplitTone,
  applyVignette,
  applyGrain,
  applyFade,
  applySharpness,
  applyClarity,
} from './effects';
import { applyTransformToCanvas } from './transform';
import { calculateCropRect } from './crop';
import { renderTextLayers } from './text';
import { FILTER_PRESETS } from '@/config/filters';

export interface RenderState {
  adjustments: AdjustmentValues;
  filter: { name: string; intensity: number };
  crop: CropState;
  transform: TransformState;
  effects: EffectsState;
  textLayers: TextLayer[];
}

function blendAdjustments(
  base: AdjustmentValues,
  filterAdj: Partial<AdjustmentValues>,
  intensity: number
): AdjustmentValues {
  const result = { ...base };
  const t = intensity / 100;

  for (const key of Object.keys(filterAdj) as (keyof AdjustmentValues)[]) {
    const filterVal = filterAdj[key];
    if (filterVal !== undefined) {
      result[key] = base[key] + filterVal * t;
    }
  }

  return result;
}

function applyColorOverlay(
  imageData: ImageData,
  overlay: NonNullable<FilterPreset['colorOverlay']>,
  intensity: number
): void {
  const data = imageData.data;
  const len = data.length;
  const alpha = overlay.a * (intensity / 100);

  if (overlay.blendMode === 'overlay') {
    for (let i = 0; i < len; i += 4) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;

      // Overlay blend: if base < 0.5: 2*base*blend, else: 1 - 2*(1-base)*(1-blend)
      const or = overlay.r / 255;
      const og = overlay.g / 255;
      const ob = overlay.b / 255;

      const blendR = r < 0.5 ? 2 * r * or : 1 - 2 * (1 - r) * (1 - or);
      const blendG = g < 0.5 ? 2 * g * og : 1 - 2 * (1 - g) * (1 - og);
      const blendB = b < 0.5 ? 2 * b * ob : 1 - 2 * (1 - b) * (1 - ob);

      data[i] = clamp(Math.round((r + (blendR - r) * alpha) * 255), 0, 255);
      data[i + 1] = clamp(Math.round((g + (blendG - g) * alpha) * 255), 0, 255);
      data[i + 2] = clamp(Math.round((b + (blendB - b) * alpha) * 255), 0, 255);
    }
  } else {
    // Normal blend
    for (let i = 0; i < len; i += 4) {
      data[i] = clamp(Math.round(data[i] + (overlay.r - data[i]) * alpha), 0, 255);
      data[i + 1] = clamp(Math.round(data[i + 1] + (overlay.g - data[i + 1]) * alpha), 0, 255);
      data[i + 2] = clamp(Math.round(data[i + 2] + (overlay.b - data[i + 2]) * alpha), 0, 255);
    }
  }
}

function isDefaultCurve(points: [number, number][]): boolean {
  if (points.length !== DEFAULT_CURVE_POINTS.length) return false;
  for (let i = 0; i < points.length; i++) {
    if (points[i][0] !== DEFAULT_CURVE_POINTS[i][0] || points[i][1] !== DEFAULT_CURVE_POINTS[i][1]) {
      return false;
    }
  }
  return true;
}

function hasNonZeroHSL(effects: EffectsState): boolean {
  for (const ch of Object.values(effects.hsl)) {
    if (ch.hue !== 0 || ch.saturation !== 0 || ch.luminance !== 0) return true;
  }
  return false;
}

export function renderToCanvas(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  state: RenderState,
  quality: number
): void {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  const imgWidth = image.naturalWidth;
  const imgHeight = image.naturalHeight;
  if (imgWidth <= 0 || imgHeight <= 0) return;

  // Quality scaling
  const scale = clamp(quality, 0.1, 1);
  let srcX = 0;
  let srcY = 0;
  let srcWidth = imgWidth;
  let srcHeight = imgHeight;

  // Resolve crop source rectangle. If crop is invalid/empty, fall back to full image.
  if (state.crop.applied) {
    const cropRect = calculateCropRect(imgWidth, imgHeight, state.crop);
    if (cropRect.width > 0 && cropRect.height > 0) {
      srcX = clamp(cropRect.x, 0, imgWidth - 1);
      srcY = clamp(cropRect.y, 0, imgHeight - 1);
      srcWidth = clamp(cropRect.width, 1, imgWidth - srcX);
      srcHeight = clamp(cropRect.height, 1, imgHeight - srcY);
    }
  }

  const workWidth = Math.max(1, Math.round(srcWidth * scale));
  const workHeight = Math.max(1, Math.round(srcHeight * scale));

  canvas.width = workWidth;
  canvas.height = workHeight;

  // 1. Clear canvas
  ctx.clearRect(0, 0, workWidth, workHeight);

  // 2. Save context state
  ctx.save();

  // 3. Apply transform
  applyTransformToCanvas(ctx, state.transform, workWidth, workHeight);

  // 4. Draw image (cropped if needed)
  ctx.drawImage(
    image,
    srcX,
    srcY,
    srcWidth,
    srcHeight,
    0,
    0,
    workWidth,
    workHeight
  );

  const cw = canvas.width;
  const ch = canvas.height;
  if (cw <= 0 || ch <= 0) {
    ctx.restore();
    return;
  }

  // 5. Get imageData
  let imageData = ctx.getImageData(0, 0, cw, ch);

  // 6. Apply adjustments
  const filterPreset = state.filter.name !== 'Original'
    ? FILTER_PRESETS.find((f) => f.name === state.filter.name)
    : undefined;

  let finalAdjustments = state.adjustments;

  // 7. Blend with filter if active
  if (filterPreset && state.filter.intensity > 0) {
    finalAdjustments = blendAdjustments(
      state.adjustments,
      filterPreset.adjustments,
      state.filter.intensity
    );
  }

  // Apply the core adjustments (excluding effects handled separately)
  const coreAdjustments: AdjustmentValues = {
    ...DEFAULT_ADJUSTMENTS,
    brightness: finalAdjustments.brightness,
    contrast: finalAdjustments.contrast,
    exposure: finalAdjustments.exposure,
    highlights: finalAdjustments.highlights,
    shadows: finalAdjustments.shadows,
    saturation: finalAdjustments.saturation,
    temperature: finalAdjustments.temperature,
    tint: finalAdjustments.tint,
    sharpness: 0,
    blur: 0,
    clarity: 0,
    vignette: 0,
    grain: 0,
    fade: 0,
  };

  const hasCore =
    coreAdjustments.brightness !== 0 ||
    coreAdjustments.contrast !== 0 ||
    coreAdjustments.exposure !== 0 ||
    coreAdjustments.highlights !== 0 ||
    coreAdjustments.shadows !== 0 ||
    coreAdjustments.saturation !== 0 ||
    coreAdjustments.temperature !== 0 ||
    coreAdjustments.tint !== 0;

  if (hasCore) {
    imageData = applyAdjustments(imageData, coreAdjustments);
  }

  // Apply color overlay from filter
  if (filterPreset?.colorOverlay && state.filter.intensity > 0) {
    applyColorOverlay(imageData, filterPreset.colorOverlay, state.filter.intensity);
  }

  // 8. HSL adjustments
  if (hasNonZeroHSL(state.effects)) {
    imageData = applyHSL(imageData, state.effects.hsl);
  }

  // 9. Curve
  if (!isDefaultCurve(state.effects.curve.points)) {
    imageData = applyCurve(imageData, state.effects.curve.points);
  }

  // 10. Split toning
  if (
    state.effects.splitTone.highlights.saturation > 0 ||
    state.effects.splitTone.shadows.saturation > 0
  ) {
    imageData = applySplitTone(imageData, state.effects.splitTone);
  }

  // 11-15. Effect adjustments (use blended values)
  const vignetteAmount = finalAdjustments.vignette;
  const grainAmount = finalAdjustments.grain;
  const fadeAmount = finalAdjustments.fade;
  const sharpnessAmount = finalAdjustments.sharpness;
  const clarityAmount = finalAdjustments.clarity;

  if (vignetteAmount > 0) {
    imageData = applyVignette(imageData, vignetteAmount, cw, ch);
  }

  if (grainAmount > 0) {
    imageData = applyGrain(imageData, grainAmount);
  }

  if (fadeAmount > 0) {
    imageData = applyFade(imageData, fadeAmount);
  }

  if (sharpnessAmount > 0) {
    imageData = applySharpness(imageData, sharpnessAmount, cw, ch);
  }

  if (clarityAmount !== 0) {
    imageData = applyClarity(imageData, clarityAmount, cw, ch);
  }

  // 16. Put imageData back
  ctx.putImageData(imageData, 0, 0);

  // 17. Render text layers
  if (state.textLayers.length > 0) {
    renderTextLayers(ctx, state.textLayers, scale);
  }

  // 18. Restore context
  ctx.restore();
}

export function renderThumbnail(
  image: HTMLImageElement,
  filter: FilterPreset,
  size: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  // Calculate thumbnail dimensions maintaining aspect ratio
  const aspect = image.naturalWidth / image.naturalHeight;
  let thumbWidth: number;
  let thumbHeight: number;

  if (aspect >= 1) {
    thumbWidth = size;
    thumbHeight = Math.round(size / aspect);
  } else {
    thumbHeight = size;
    thumbWidth = Math.round(size * aspect);
  }

  canvas.width = thumbWidth;
  canvas.height = thumbHeight;

  // Draw scaled image
  ctx.drawImage(image, 0, 0, thumbWidth, thumbHeight);

  // Apply filter adjustments if not Original
  if (filter.name !== 'Original' && Object.keys(filter.adjustments).length > 0) {
    let imageData = ctx.getImageData(0, 0, thumbWidth, thumbHeight);

    const adjustments: AdjustmentValues = {
      ...DEFAULT_ADJUSTMENTS,
      ...filter.adjustments,
    };

    // Apply core adjustments
    const coreAdjustments: AdjustmentValues = {
      ...adjustments,
      sharpness: 0,
      blur: 0,
      clarity: 0,
      vignette: 0,
      grain: 0,
      fade: 0,
    };

    imageData = applyAdjustments(imageData, coreAdjustments);

    // Apply color overlay
    if (filter.colorOverlay) {
      applyColorOverlay(imageData, filter.colorOverlay, 100);
    }

    // Apply effect-type adjustments for thumbnail
    if (adjustments.vignette > 0) {
      imageData = applyVignette(imageData, adjustments.vignette, thumbWidth, thumbHeight);
    }
    if (adjustments.grain > 0) {
      imageData = applyGrain(imageData, adjustments.grain);
    }
    if (adjustments.fade > 0) {
      imageData = applyFade(imageData, adjustments.fade);
    }

    ctx.putImageData(imageData, 0, 0);
  }

  return canvas;
}
