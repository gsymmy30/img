import { AdjustmentDefinition, AdjustmentValues, AspectRatioOption, HSLChannel, HSLChannelName } from './types';

export const ADJUSTMENT_DEFINITIONS: AdjustmentDefinition[] = [
  // Light
  { key: 'brightness', label: 'Brightness', min: -100, max: 100, default: 0, step: 1, group: 'Light' },
  { key: 'contrast', label: 'Contrast', min: -100, max: 100, default: 0, step: 1, group: 'Light' },
  { key: 'exposure', label: 'Exposure', min: -100, max: 100, default: 0, step: 1, group: 'Light' },
  { key: 'highlights', label: 'Highlights', min: -100, max: 100, default: 0, step: 1, group: 'Light' },
  { key: 'shadows', label: 'Shadows', min: -100, max: 100, default: 0, step: 1, group: 'Light' },
  // Color
  { key: 'saturation', label: 'Saturation', min: -100, max: 100, default: 0, step: 1, group: 'Color' },
  { key: 'temperature', label: 'Temperature', min: -100, max: 100, default: 0, step: 1, group: 'Color', gradient: ['#4A90D9', '#FF8C42'] },
  { key: 'tint', label: 'Tint', min: -100, max: 100, default: 0, step: 1, group: 'Color', gradient: ['#4ADE80', '#E879F9'] },
  // Detail
  { key: 'sharpness', label: 'Sharpness', min: 0, max: 100, default: 0, step: 1, group: 'Detail' },
  { key: 'blur', label: 'Blur', min: 0, max: 100, default: 0, step: 1, group: 'Detail' },
  { key: 'clarity', label: 'Clarity', min: -100, max: 100, default: 0, step: 1, group: 'Detail' },
  // Effects
  { key: 'vignette', label: 'Vignette', min: 0, max: 100, default: 0, step: 1, group: 'Effects' },
  { key: 'grain', label: 'Grain', min: 0, max: 100, default: 0, step: 1, group: 'Effects' },
  { key: 'fade', label: 'Fade', min: 0, max: 100, default: 0, step: 1, group: 'Effects' },
];

export const DEFAULT_ADJUSTMENTS: AdjustmentValues = {
  brightness: 0,
  contrast: 0,
  exposure: 0,
  highlights: 0,
  shadows: 0,
  saturation: 0,
  temperature: 0,
  tint: 0,
  sharpness: 0,
  blur: 0,
  clarity: 0,
  vignette: 0,
  grain: 0,
  fade: 0,
};

export const ADJUSTMENT_GROUPS = ['Light', 'Color', 'Detail', 'Effects'] as const;

export const ASPECT_RATIOS: AspectRatioOption[] = [
  { label: 'Free', value: null },
  { label: '1:1', value: '1:1', ratio: 1 },
  { label: '4:3', value: '4:3', ratio: 4 / 3 },
  { label: '3:2', value: '3:2', ratio: 3 / 2 },
  { label: '16:9', value: '16:9', ratio: 16 / 9 },
  { label: '9:16', value: '9:16', ratio: 9 / 16 },
  { label: '4:5', value: '4:5', ratio: 4 / 5 },
  { label: '5:7', value: '5:7', ratio: 5 / 7 },
];

export const ZOOM_MIN = 0.1;
export const ZOOM_MAX = 5;
export const ZOOM_STEP = 0.1;
export const HISTORY_MAX = 50;
export const RENDER_DEBOUNCE_MS = 200;
export const HISTORY_DEBOUNCE_MS = 500;

export const HSL_CHANNEL_NAMES: HSLChannelName[] = [
  'Red', 'Orange', 'Yellow', 'Green', 'Cyan', 'Blue', 'Purple', 'Magenta',
];

export const HSL_CHANNEL_COLORS: Record<HSLChannelName, string> = {
  Red: '#FF4757',
  Orange: '#FF6348',
  Yellow: '#FECA57',
  Green: '#2ED573',
  Cyan: '#18DCFF',
  Blue: '#3742FA',
  Purple: '#A855F7',
  Magenta: '#E879F9',
};

export const DEFAULT_HSL: Record<HSLChannelName, HSLChannel> = {
  Red: { hue: 0, saturation: 0, luminance: 0 },
  Orange: { hue: 0, saturation: 0, luminance: 0 },
  Yellow: { hue: 0, saturation: 0, luminance: 0 },
  Green: { hue: 0, saturation: 0, luminance: 0 },
  Cyan: { hue: 0, saturation: 0, luminance: 0 },
  Blue: { hue: 0, saturation: 0, luminance: 0 },
  Purple: { hue: 0, saturation: 0, luminance: 0 },
  Magenta: { hue: 0, saturation: 0, luminance: 0 },
};

export const DEFAULT_CURVE_POINTS: [number, number][] = [
  [0, 0],
  [128, 128],
  [255, 255],
];

export const DEFAULT_SPLIT_TONE = {
  highlights: { color: '#FFD700', saturation: 0 },
  shadows: { color: '#4169E1', saturation: 0 },
  balance: 0,
};

export const AVAILABLE_FONTS = [
  'Inter',
  'Syne',
  'DM Sans',
  'Playfair Display',
  'Space Grotesk',
  'Caveat',
  'Bebas Neue',
  'Poppins',
  'Montserrat',
  'Lora',
  'Oswald',
  'Pacifico',
  'Raleway',
  'Roboto Mono',
  'Dancing Script',
];

export const KEYBOARD_SHORTCUTS = [
  { key: 'mod+z', label: 'Ctrl+Z', description: 'Undo' },
  { key: 'mod+shift+z', label: 'Ctrl+Shift+Z', description: 'Redo' },
  { key: 'mod+s', label: 'Ctrl+S', description: 'Export' },
  { key: 'mod+0', label: 'Ctrl+0', description: 'Fit to screen' },
  { key: 'mod+equal', label: 'Ctrl++', description: 'Zoom in' },
  { key: 'mod+minus', label: 'Ctrl+-', description: 'Zoom out' },
  { key: '[', label: '[', description: 'Previous filter' },
  { key: ']', label: ']', description: 'Next filter' },
  { key: '\\', label: '\\', description: 'Toggle compare' },
  { key: 'r', label: 'R', description: 'Reset adjustments' },
  { key: 'c', label: 'C', description: 'Crop tool' },
  { key: '?', label: 'Shift+?', description: 'Keyboard shortcuts' },
];

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/tiff',
];

export const EXPORT_FORMATS = [
  { label: 'JPEG', value: 'jpeg' as const },
  { label: 'PNG', value: 'png' as const },
  { label: 'WebP', value: 'webp' as const },
];
