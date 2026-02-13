import { HSLChannel, HSLChannelName, SplitToneSettings } from '@/lib/types';
import { clamp, rgbToHsl, hslToRgb, hexToRgb, cubicInterpolation, seededRandom } from '@/lib/utils';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// HSL channel hue ranges (in degrees)
const HSL_RANGES: Record<HSLChannelName, [number, number]> = {
  Red: [345, 15],
  Orange: [15, 45],
  Yellow: [45, 75],
  Green: [75, 165],
  Cyan: [165, 195],
  Blue: [195, 255],
  Purple: [255, 285],
  Magenta: [285, 345],
};

function getChannelWeight(hue: number, channel: HSLChannelName): number {
  const [start, end] = HSL_RANGES[channel];
  const blendWidth = 15;

  // Normalize hue to 0-360
  hue = ((hue % 360) + 360) % 360;

  if (channel === 'Red') {
    // Red wraps around 0/360
    if (hue >= 345 - blendWidth || hue <= 15 + blendWidth) {
      const distFromCenter = hue >= 180 ? 360 - hue : hue;
      if (distFromCenter <= 15) return 1;
      if (distFromCenter <= 15 + blendWidth) return 1 - (distFromCenter - 15) / blendWidth;
      return 0;
    }
    return 0;
  }

  const center = (start + end) / 2;
  const halfRange = (end - start) / 2;
  const dist = Math.abs(hue - center);

  if (dist <= halfRange) return 1;
  if (dist <= halfRange + blendWidth) return 1 - (dist - halfRange) / blendWidth;
  return 0;
}

export function applyHSL(
  imageData: ImageData,
  hsl: Record<HSLChannelName, HSLChannel>
): ImageData {
  const data = imageData.data;
  const len = data.length;
  const channels = Object.keys(hsl) as HSLChannelName[];

  // Check if any adjustments are non-zero
  let hasAdjustment = false;
  for (const ch of channels) {
    const { hue, saturation, luminance } = hsl[ch];
    if (hue !== 0 || saturation !== 0 || luminance !== 0) {
      hasAdjustment = true;
      break;
    }
  }
  if (!hasAdjustment) return imageData;

  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    let [h, s, l] = rgbToHsl(r, g, b);

    let hueShift = 0;
    let satShift = 0;
    let lumShift = 0;

    for (const ch of channels) {
      const adj = hsl[ch];
      if (adj.hue === 0 && adj.saturation === 0 && adj.luminance === 0) continue;

      const weight = getChannelWeight(h, ch);
      if (weight <= 0) continue;

      hueShift += adj.hue * weight;
      satShift += adj.saturation * weight;
      lumShift += adj.luminance * weight;
    }

    if (hueShift !== 0 || satShift !== 0 || lumShift !== 0) {
      h = ((h + hueShift) % 360 + 360) % 360;
      s = clamp(s + satShift, 0, 100);
      l = clamp(l + lumShift, 0, 100);

      const [nr, ng, nb] = hslToRgb(h, s, l);
      data[i] = nr;
      data[i + 1] = ng;
      data[i + 2] = nb;
    }
  }

  return imageData;
}

export function applyCurve(imageData: ImageData, points: [number, number][]): ImageData {
  const lut = cubicInterpolation(points);
  const data = imageData.data;
  const len = data.length;

  for (let i = 0; i < len; i += 4) {
    data[i] = lut[data[i]];
    data[i + 1] = lut[data[i + 1]];
    data[i + 2] = lut[data[i + 2]];
  }

  return imageData;
}

export function applySplitTone(imageData: ImageData, splitTone: SplitToneSettings): ImageData {
  const data = imageData.data;
  const len = data.length;

  const highlightRgb = hexToRgb(splitTone.highlights.color);
  const shadowRgb = hexToRgb(splitTone.shadows.color);
  const hSat = splitTone.highlights.saturation / 100;
  const sSat = splitTone.shadows.saturation / 100;
  const balance = splitTone.balance / 100; // -1 to 1
  const midpoint = 0.5 + balance * 0.25;

  if (hSat === 0 && sSat === 0) return imageData;

  for (let i = 0; i < len; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    if (luminance > midpoint && hSat > 0) {
      const weight = smoothstep(midpoint - 0.1, midpoint + 0.1, luminance) * hSat;
      data[i] = clamp(Math.round(r + (highlightRgb[0] - r) * weight * 0.3), 0, 255);
      data[i + 1] = clamp(Math.round(g + (highlightRgb[1] - g) * weight * 0.3), 0, 255);
      data[i + 2] = clamp(Math.round(b + (highlightRgb[2] - b) * weight * 0.3), 0, 255);
    } else if (luminance <= midpoint && sSat > 0) {
      const weight = (1 - smoothstep(midpoint - 0.1, midpoint + 0.1, luminance)) * sSat;
      data[i] = clamp(Math.round(r + (shadowRgb[0] - r) * weight * 0.3), 0, 255);
      data[i + 1] = clamp(Math.round(g + (shadowRgb[1] - g) * weight * 0.3), 0, 255);
      data[i + 2] = clamp(Math.round(b + (shadowRgb[2] - b) * weight * 0.3), 0, 255);
    }
  }

  return imageData;
}

export function applyVignette(
  imageData: ImageData,
  amount: number,
  width: number,
  height: number
): ImageData {
  if (amount === 0) return imageData;

  const data = imageData.data;
  const strength = amount / 100;
  const cx = width / 2;
  const cy = height / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const factor = 1 - strength * smoothstep(0.3, 1.0, distance);

      const i = (y * width + x) * 4;
      data[i] = clamp(Math.round(data[i] * factor), 0, 255);
      data[i + 1] = clamp(Math.round(data[i + 1] * factor), 0, 255);
      data[i + 2] = clamp(Math.round(data[i + 2] * factor), 0, 255);
    }
  }

  return imageData;
}

export function applyGrain(imageData: ImageData, amount: number, seed: number = 42): ImageData {
  if (amount === 0) return imageData;

  const data = imageData.data;
  const len = data.length;
  const random = seededRandom(seed);
  const strength = (amount / 100) * 50;

  for (let i = 0; i < len; i += 4) {
    const noise = (random() - 0.5) * 2 * strength;
    data[i] = clamp(Math.round(data[i] + noise), 0, 255);
    data[i + 1] = clamp(Math.round(data[i + 1] + noise), 0, 255);
    data[i + 2] = clamp(Math.round(data[i + 2] + noise), 0, 255);
  }

  return imageData;
}

export function applyFade(imageData: ImageData, amount: number): ImageData {
  if (amount === 0) return imageData;

  const data = imageData.data;
  const len = data.length;
  const fadeAmount = (amount / 100) * 80;
  const scale = (255 - fadeAmount) / 255;

  for (let i = 0; i < len; i += 4) {
    data[i] = clamp(Math.round(fadeAmount + data[i] * scale), 0, 255);
    data[i + 1] = clamp(Math.round(fadeAmount + data[i + 1] * scale), 0, 255);
    data[i + 2] = clamp(Math.round(fadeAmount + data[i + 2] * scale), 0, 255);
  }

  return imageData;
}

export function applySharpness(
  imageData: ImageData,
  amount: number,
  width: number,
  height: number
): ImageData {
  if (amount === 0) return imageData;

  const data = imageData.data;
  const strength = amount / 100;

  // Copy original data for kernel reads
  const original = new Uint8ClampedArray(data);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;

      for (let c = 0; c < 3; c++) {
        // 3x3 average of surrounding pixels
        const avg =
          (original[((y - 1) * width + (x - 1)) * 4 + c] +
            original[((y - 1) * width + x) * 4 + c] +
            original[((y - 1) * width + (x + 1)) * 4 + c] +
            original[(y * width + (x - 1)) * 4 + c] +
            original[(y * width + x) * 4 + c] +
            original[(y * width + (x + 1)) * 4 + c] +
            original[((y + 1) * width + (x - 1)) * 4 + c] +
            original[((y + 1) * width + x) * 4 + c] +
            original[((y + 1) * width + (x + 1)) * 4 + c]) /
          9;

        const diff = original[i + c] - avg;
        data[i + c] = clamp(Math.round(original[i + c] + diff * strength), 0, 255);
      }
    }
  }

  return imageData;
}

export function applyClarity(
  imageData: ImageData,
  amount: number,
  width: number,
  height: number
): ImageData {
  if (amount === 0) return imageData;

  const data = imageData.data;
  const strength = amount / 100;

  const original = new Uint8ClampedArray(data);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;

      const luminance =
        (0.299 * original[i] + 0.587 * original[i + 1] + 0.114 * original[i + 2]) / 255;
      // Weight by proximity to midtones
      const weight = 1 - Math.abs(luminance - 0.5) * 2;

      if (weight <= 0) continue;

      for (let c = 0; c < 3; c++) {
        const avg =
          (original[((y - 1) * width + (x - 1)) * 4 + c] +
            original[((y - 1) * width + x) * 4 + c] +
            original[((y - 1) * width + (x + 1)) * 4 + c] +
            original[(y * width + (x - 1)) * 4 + c] +
            original[(y * width + x) * 4 + c] +
            original[(y * width + (x + 1)) * 4 + c] +
            original[((y + 1) * width + (x - 1)) * 4 + c] +
            original[((y + 1) * width + x) * 4 + c] +
            original[((y + 1) * width + (x + 1)) * 4 + c]) /
          9;

        const diff = original[i + c] - avg;
        data[i + c] = clamp(Math.round(original[i + c] + diff * strength * weight), 0, 255);
      }
    }
  }

  return imageData;
}
