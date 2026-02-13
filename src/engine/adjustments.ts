import { AdjustmentValues } from '@/lib/types';
import { clamp } from '@/lib/utils';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function applyAdjustments(imageData: ImageData, adjustments: AdjustmentValues): ImageData {
  const data = imageData.data;
  const len = data.length;

  const {
    brightness,
    contrast,
    exposure,
    temperature,
    tint,
    saturation,
    highlights,
    shadows,
  } = adjustments;

  // Pre-compute constants
  const brightnessAmount = (brightness / 100) * 255;
  const contrastScaled = (contrast / 100) * 255;
  const contrastFactor = (259 * (contrastScaled + 255)) / (255 * (259 - contrastScaled));
  const exposureMultiplier = Math.pow(2, exposure / 100);
  const tempAmount = (temperature / 100) * 30;
  const tintAmount = tint / 100 * 30;
  const satFactor = 1 + saturation / 100;
  const highlightAmount = (highlights / 100) * 50;
  const shadowAmount = (shadows / 100) * 50;

  const hasBrightness = brightness !== 0;
  const hasContrast = contrast !== 0;
  const hasExposure = exposure !== 0;
  const hasTemp = temperature !== 0;
  const hasTint = tint !== 0;
  const hasSat = saturation !== 0;
  const hasHighlights = highlights !== 0;
  const hasShadows = shadows !== 0;

  for (let i = 0; i < len; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    // Brightness
    if (hasBrightness) {
      r += brightnessAmount;
      g += brightnessAmount;
      b += brightnessAmount;
    }

    // Contrast
    if (hasContrast) {
      r = contrastFactor * (r - 128) + 128;
      g = contrastFactor * (g - 128) + 128;
      b = contrastFactor * (b - 128) + 128;
    }

    // Exposure
    if (hasExposure) {
      r *= exposureMultiplier;
      g *= exposureMultiplier;
      b *= exposureMultiplier;
    }

    // Temperature
    if (hasTemp) {
      r += tempAmount;
      b -= tempAmount;
    }

    // Tint
    if (hasTint) {
      if (tintAmount > 0) {
        // Magenta: increase R+B, decrease G
        r += tintAmount;
        g -= tintAmount;
        b += tintAmount;
      } else {
        // Green: increase G
        g -= tintAmount; // tintAmount is negative, so this adds
      }
    }

    // Saturation (luminance-based)
    if (hasSat) {
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      r = gray + (r - gray) * satFactor;
      g = gray + (g - gray) * satFactor;
      b = gray + (b - gray) * satFactor;
    }

    // Highlights and Shadows
    if (hasHighlights || hasShadows) {
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      if (hasHighlights) {
        const weight = smoothstep(0.25, 0.75, luminance);
        const amt = highlightAmount * weight;
        r += amt;
        g += amt;
        b += amt;
      }

      if (hasShadows) {
        const weight = 1 - smoothstep(0.25, 0.75, luminance);
        const amt = shadowAmount * weight;
        r += amt;
        g += amt;
        b += amt;
      }
    }

    data[i] = clamp(Math.round(r), 0, 255);
    data[i + 1] = clamp(Math.round(g), 0, 255);
    data[i + 2] = clamp(Math.round(b), 0, 255);
  }

  return imageData;
}
