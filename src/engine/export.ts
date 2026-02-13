export async function exportImage(
  canvas: HTMLCanvasElement,
  format: 'jpeg' | 'png' | 'webp',
  quality: number,
  scale: number
): Promise<Blob> {
  let sourceCanvas = canvas;

  if (scale !== 1) {
    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = Math.round(canvas.width * scale);
    scaledCanvas.height = Math.round(canvas.height * scale);
    const ctx = scaledCanvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create scaled canvas context');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);
    sourceCanvas = scaledCanvas;
  }

  const mimeType = `image/${format}`;

  return new Promise<Blob>((resolve, reject) => {
    sourceCanvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create image blob'));
        }
      },
      mimeType,
      format === 'png' ? undefined : quality / 100
    );
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(blob: Blob): Promise<void> {
  const item = new ClipboardItem({ [blob.type]: blob });
  await navigator.clipboard.write([item]);
}

export async function estimateFileSize(
  canvas: HTMLCanvasElement,
  format: string,
  quality: number
): Promise<number> {
  return new Promise<number>((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(blob ? blob.size : 0);
      },
      `image/${format}`,
      format === 'png' ? undefined : quality / 100
    );
  });
}
