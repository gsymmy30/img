import { TextLayer } from '@/lib/types';

export function renderTextLayers(
  ctx: CanvasRenderingContext2D,
  layers: TextLayer[],
  scale: number
): void {
  for (const layer of layers) {
    if (!layer.text) continue;

    ctx.save();

    const fontSize = layer.size * scale;
    const fontStyle = `${layer.italic ? 'italic ' : ''}${layer.bold ? 'bold ' : ''}${fontSize}px "${layer.font}"`;

    ctx.font = fontStyle;
    ctx.fillStyle = layer.color;
    ctx.textAlign = layer.align;
    ctx.textBaseline = 'top';
    ctx.globalAlpha = layer.opacity;

    const x = layer.x * scale;
    const y = layer.y * scale;

    ctx.translate(x, y);

    if (layer.rotation !== 0) {
      ctx.rotate((layer.rotation * Math.PI) / 180);
    }

    // Handle multi-line text
    const lines = layer.text.split('\n');
    const lineHeight = fontSize * 1.2;

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 0, i * lineHeight);
    }

    ctx.restore();
  }
}
