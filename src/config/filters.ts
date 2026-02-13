import { FilterPreset } from '@/lib/types';

export const FILTER_PRESETS: FilterPreset[] = [
  {
    name: 'Original',
    adjustments: {},
  },
  {
    name: 'Cream',
    adjustments: {
      temperature: 15,
      saturation: -20,
      contrast: -10,
      fade: 15,
      highlights: 10,
    },
  },
  {
    name: 'Dusk',
    adjustments: {
      temperature: 30,
      contrast: -15,
      fade: 25,
      saturation: -10,
      brightness: 5,
    },
    colorOverlay: { r: 255, g: 140, b: 50, a: 0.05, blendMode: 'overlay' },
  },
  {
    name: 'Arctic',
    adjustments: {
      temperature: -35,
      contrast: 20,
      saturation: -15,
      highlights: 10,
      shadows: -5,
    },
  },
  {
    name: 'Honey',
    adjustments: {
      temperature: 25,
      saturation: 10,
      highlights: 15,
      contrast: 5,
      vignette: 15,
    },
    colorOverlay: { r: 255, g: 200, b: 50, a: 0.04, blendMode: 'overlay' },
  },
  {
    name: 'Noir',
    adjustments: {
      saturation: -100,
      contrast: 40,
      brightness: -5,
      grain: 10,
      shadows: -15,
    },
  },
  {
    name: 'Faded',
    adjustments: {
      contrast: -20,
      fade: 30,
      saturation: -25,
      highlights: 15,
      brightness: 5,
    },
  },
  {
    name: 'Bloom',
    adjustments: {
      brightness: 10,
      contrast: -15,
      saturation: -10,
      temperature: 10,
      fade: 10,
    },
    colorOverlay: { r: 255, g: 180, b: 200, a: 0.06, blendMode: 'overlay' },
  },
  {
    name: 'Ember',
    adjustments: {
      temperature: 35,
      contrast: 15,
      saturation: 10,
      vignette: 20,
    },
    colorOverlay: { r: 200, g: 80, b: 30, a: 0.06, blendMode: 'overlay' },
  },
  {
    name: 'Ocean',
    adjustments: {
      temperature: -20,
      contrast: 10,
      saturation: 5,
      shadows: 10,
    },
    colorOverlay: { r: 0, g: 150, b: 150, a: 0.05, blendMode: 'overlay' },
  },
  {
    name: 'Film',
    adjustments: {
      grain: 15,
      temperature: 10,
      fade: 15,
      vignette: 10,
      contrast: 5,
      saturation: -5,
    },
  },
  {
    name: 'Polaroid',
    adjustments: {
      temperature: 15,
      saturation: -15,
      fade: 10,
      contrast: -5,
      brightness: 8,
    },
  },
  {
    name: 'Tokyo',
    adjustments: {
      contrast: 25,
      saturation: 20,
      temperature: -10,
      sharpness: 10,
    },
  },
  {
    name: 'Golden',
    adjustments: {
      temperature: 40,
      saturation: 15,
      highlights: 20,
    },
    colorOverlay: { r: 255, g: 215, b: 0, a: 0.06, blendMode: 'overlay' },
  },
  {
    name: 'Lavender',
    adjustments: {
      saturation: -10,
      contrast: -10,
      fade: 15,
      temperature: -5,
    },
    colorOverlay: { r: 180, g: 130, b: 255, a: 0.08, blendMode: 'overlay' },
  },
  {
    name: 'Vintage',
    adjustments: {
      fade: 25,
      temperature: 15,
      vignette: 25,
      grain: 20,
      saturation: -20,
      contrast: -10,
    },
  },
  {
    name: 'Chrome',
    adjustments: {
      temperature: -15,
      contrast: 30,
      saturation: -20,
      sharpness: 15,
    },
  },
  {
    name: 'Sunset',
    adjustments: {
      temperature: 30,
      saturation: 20,
      highlights: 10,
    },
    colorOverlay: { r: 255, g: 130, b: 100, a: 0.06, blendMode: 'overlay' },
  },
  {
    name: 'Forest',
    adjustments: {
      temperature: 5,
      saturation: 5,
      contrast: 5,
      shadows: 10,
    },
    colorOverlay: { r: 50, g: 120, b: 50, a: 0.05, blendMode: 'overlay' },
  },
  {
    name: 'Midnight',
    adjustments: {
      temperature: -20,
      brightness: -15,
      contrast: 15,
      highlights: 5,
    },
    colorOverlay: { r: 20, g: 30, b: 80, a: 0.08, blendMode: 'overlay' },
  },
  {
    name: 'Peach',
    adjustments: {
      temperature: 15,
      saturation: -5,
      fade: 10,
      contrast: -5,
    },
    colorOverlay: { r: 255, g: 180, b: 150, a: 0.07, blendMode: 'overlay' },
  },
  {
    name: 'Retro',
    adjustments: {
      temperature: 10,
      saturation: -10,
      contrast: 10,
      grain: 15,
      fade: 15,
      tint: 10,
    },
    colorOverlay: { r: 200, g: 200, b: 50, a: 0.04, blendMode: 'overlay' },
  },
];
