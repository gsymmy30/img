export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function invLerp(a: number, b: number, value: number): number {
  return (value - a) / (b - a);
}

export function remap(
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  value: number
): number {
  const t = invLerp(inMin, inMax, value);
  return lerp(outMin, outMax, t);
}

export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): T & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout>;
  const debounced = ((...args: unknown[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  }) as T & { cancel: () => void };
  debounced.cancel = () => clearTimeout(timeoutId);
  return debounced;
}

export function throttle<T extends (...args: unknown[]) => void>(
  fn: T,
  limit: number
): T {
  let inThrottle = false;
  return ((...args: unknown[]) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  }) as T;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// Color conversions
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return [h * 360, s * 100, l * 100];
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360;
  s /= 100;
  l /= 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

export function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [0, 0, 0];
  return [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => {
    const hex = clamp(Math.round(x), 0, 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

// Seeded random for grain consistency
export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// Cubic spline interpolation for tone curves
export function cubicInterpolation(points: [number, number][]): Uint8Array {
  const lut = new Uint8Array(256);

  if (points.length < 2) {
    for (let i = 0; i < 256; i++) lut[i] = i;
    return lut;
  }

  // Sort points by x
  const sorted = [...points].sort((a, b) => a[0] - b[0]);

  for (let i = 0; i < 256; i++) {
    // Find surrounding points
    let p0: [number, number], p1: [number, number];
    let idx = 0;

    for (let j = 0; j < sorted.length - 1; j++) {
      if (i >= sorted[j][0] && i <= sorted[j + 1][0]) {
        idx = j;
        break;
      }
      if (i > sorted[j + 1][0]) idx = j + 1;
    }

    if (idx >= sorted.length - 1) {
      lut[i] = clamp(Math.round(sorted[sorted.length - 1][1]), 0, 255);
      continue;
    }

    p0 = sorted[idx];
    p1 = sorted[idx + 1];

    if (p1[0] === p0[0]) {
      lut[i] = clamp(Math.round(p1[1]), 0, 255);
      continue;
    }

    const t = (i - p0[0]) / (p1[0] - p0[0]);
    // Smooth step interpolation
    const smoothT = t * t * (3 - 2 * t);
    const val = p0[1] + (p1[1] - p0[1]) * smoothT;
    lut[i] = clamp(Math.round(val), 0, 255);
  }

  return lut;
}
