import { TransformState } from '@/lib/types';

export function getTransformMatrix(
  rotation: number,
  flipH: boolean,
  flipV: boolean,
  width: number,
  height: number
): { a: number; b: number; c: number; d: number; e: number; f: number } {
  const radians = (rotation * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  const scaleX = flipH ? -1 : 1;
  const scaleY = flipV ? -1 : 1;

  // Combined transform: translate to center, rotate, flip, translate back
  const a = cos * scaleX;
  const b = sin * scaleX;
  const c = -sin * scaleY;
  const d = cos * scaleY;
  const e = width / 2;
  const f = height / 2;

  return { a, b, c, d, e, f };
}

export function applyTransformToCanvas(
  ctx: CanvasRenderingContext2D,
  transform: TransformState,
  width: number,
  height: number
): void {
  const { rotation, flipH, flipV } = transform;

  if (rotation === 0 && !flipH && !flipV) return;

  ctx.translate(width / 2, height / 2);

  if (rotation !== 0) {
    ctx.rotate((rotation * Math.PI) / 180);
  }

  if (flipH || flipV) {
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  }

  ctx.translate(-width / 2, -height / 2);
}
