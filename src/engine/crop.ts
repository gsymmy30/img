import { CropState } from '@/lib/types';
import { clamp } from '@/lib/utils';

export function calculateCropRect(
  imageWidth: number,
  imageHeight: number,
  crop: CropState
): { x: number; y: number; width: number; height: number } {
  return {
    x: Math.round(crop.x * imageWidth),
    y: Math.round(crop.y * imageHeight),
    width: Math.round(crop.width * imageWidth),
    height: Math.round(crop.height * imageHeight),
  };
}

export function constrainCropToAspectRatio(
  crop: CropState,
  aspectRatio: number,
  imageWidth: number,
  imageHeight: number
): CropState {
  const imageAspect = imageWidth / imageHeight;
  let newWidth = crop.width;
  let newHeight = crop.height;

  // Convert to pixel-relative aspect
  const targetAspect = aspectRatio / imageAspect;

  if (targetAspect > newWidth / newHeight) {
    // Width-constrained
    newHeight = newWidth / targetAspect;
  } else {
    // Height-constrained
    newWidth = newHeight * targetAspect;
  }

  // Ensure crop stays within bounds
  newWidth = clamp(newWidth, 0.01, 1);
  newHeight = clamp(newHeight, 0.01, 1);

  const x = clamp(crop.x, 0, 1 - newWidth);
  const y = clamp(crop.y, 0, 1 - newHeight);

  return {
    ...crop,
    x,
    y,
    width: newWidth,
    height: newHeight,
  };
}

export function getCropHandles(
  crop: CropState
): { type: string; x: number; y: number; cursor: string }[] {
  const { x, y, width, height } = crop;
  const mx = x + width / 2;
  const my = y + height / 2;

  return [
    { type: 'top-left', x, y, cursor: 'nwse-resize' },
    { type: 'top', x: mx, y, cursor: 'ns-resize' },
    { type: 'top-right', x: x + width, y, cursor: 'nesw-resize' },
    { type: 'right', x: x + width, y: my, cursor: 'ew-resize' },
    { type: 'bottom-right', x: x + width, y: y + height, cursor: 'nwse-resize' },
    { type: 'bottom', x: mx, y: y + height, cursor: 'ns-resize' },
    { type: 'bottom-left', x, y: y + height, cursor: 'nesw-resize' },
    { type: 'left', x, y: my, cursor: 'ew-resize' },
  ];
}
