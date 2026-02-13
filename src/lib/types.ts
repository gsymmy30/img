export interface AdjustmentValues {
  brightness: number;
  contrast: number;
  exposure: number;
  highlights: number;
  shadows: number;
  saturation: number;
  temperature: number;
  tint: number;
  sharpness: number;
  blur: number;
  clarity: number;
  vignette: number;
  grain: number;
  fade: number;
}

export interface AdjustmentDefinition {
  key: keyof AdjustmentValues;
  label: string;
  min: number;
  max: number;
  default: number;
  step: number;
  group: AdjustmentGroup;
  gradient?: [string, string];
}

export type AdjustmentGroup = 'Light' | 'Color' | 'Detail' | 'Effects';

export interface FilterPreset {
  name: string;
  adjustments: Partial<AdjustmentValues>;
  colorOverlay?: {
    r: number;
    g: number;
    b: number;
    a: number;
    blendMode: string;
  };
  curveAdjustment?: number[][];
}

export interface CropState {
  active: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  aspectRatio: string | null;
  applied: boolean;
}

export interface TransformState {
  rotation: number;
  flipH: boolean;
  flipV: boolean;
}

export interface HSLChannel {
  hue: number;
  saturation: number;
  luminance: number;
}

export type HSLChannelName =
  | 'Red'
  | 'Orange'
  | 'Yellow'
  | 'Green'
  | 'Cyan'
  | 'Blue'
  | 'Purple'
  | 'Magenta';

export interface SplitToneSettings {
  highlights: { color: string; saturation: number };
  shadows: { color: string; saturation: number };
  balance: number;
}

export interface CurveState {
  points: [number, number][];
}

export interface EffectsState {
  hsl: Record<HSLChannelName, HSLChannel>;
  curve: CurveState;
  splitTone: SplitToneSettings;
}

export interface TextLayer {
  id: string;
  text: string;
  font: string;
  size: number;
  color: string;
  bold: boolean;
  italic: boolean;
  align: 'left' | 'center' | 'right';
  opacity: number;
  x: number;
  y: number;
  rotation: number;
}

export interface ImageState {
  original: HTMLImageElement | null;
  src: string | null;
  width: number;
  height: number;
  filename: string;
}

export type ActiveTab = 'adjust' | 'filters' | 'crop' | 'effects' | 'text';

export interface UIState {
  activeTab: ActiveTab;
  zoom: number;
  panX: number;
  panY: number;
  isComparing: boolean;
  compareSplit: number;
  showExportModal: boolean;
  showShortcuts: boolean;
}

export interface EditorSnapshot {
  adjustments: AdjustmentValues;
  filter: { name: string; intensity: number };
  crop: CropState;
  transform: TransformState;
  effects: EffectsState;
  textLayers: TextLayer[];
}

export interface HistoryState {
  past: EditorSnapshot[];
  future: EditorSnapshot[];
}

export type ExportFormat = 'jpeg' | 'png' | 'webp';

export interface ExportSettings {
  format: ExportFormat;
  quality: number;
  scale: number;
}

export interface PersistedSession {
  version: 1;
  savedAt: number;
  image: {
    src: string;
    width: number;
    height: number;
    filename: string;
  };
  adjustments: AdjustmentValues;
  filter: { name: string; intensity: number };
  crop: CropState;
  transform: TransformState;
  effects: EffectsState;
  textLayers: TextLayer[];
}

export interface AspectRatioOption {
  label: string;
  value: string | null;
  ratio?: number;
}
