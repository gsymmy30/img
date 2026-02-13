'use client';

import { useEditorStore } from '@/stores/editorStore';
import { useCanvasRenderer } from '@/hooks/useCanvasRenderer';
import { useZoomPan } from '@/hooks/useZoomPan';

export default function Canvas() {
  const { canvasRef, containerRef } = useCanvasRenderer();
  const zoom = useEditorStore((s) => s.ui.zoom);
  const panX = useEditorStore((s) => s.ui.panX);
  const panY = useEditorStore((s) => s.ui.panY);
  const hasImage = useEditorStore((s) => !!s.image.original);
  const isComparing = useEditorStore((s) => s.ui.isComparing);
  const compareSplit = useEditorStore((s) => s.ui.compareSplit);
  const imageSrc = useEditorStore((s) => s.image.src);

  const { handleWheel, handleMouseDown, handleMouseMove, handleMouseUp } = useZoomPan(containerRef);

  return (
    <div
      ref={containerRef}
      className="flex-1 relative overflow-hidden bg-[#0D0D0F] flex items-center justify-center"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {hasImage ? (
        <div
          style={{
            transform: `translate(${panX}px, ${panY}px)`,
            transformOrigin: 'center center',
          }}
        >
          <div
            className="checkerboard relative"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            {/* Comparison: show original image underneath */}
            {isComparing && imageSrc && (
              <img
                src={imageSrc}
                alt="Original"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                style={{ imageRendering: 'auto' }}
              />
            )}
            <canvas
              ref={canvasRef}
              className="block max-w-none"
              style={
                isComparing
                  ? {
                      position: 'relative',
                      clipPath: `inset(0 ${100 - compareSplit}% 0 0)`,
                    }
                  : undefined
              }
            />
            {isComparing && (
              <div
                className="absolute top-0 bottom-0 w-px bg-white/80 pointer-events-none"
                style={{ left: `${compareSplit}%` }}
              />
            )}
          </div>
        </div>
      ) : (
        <p className="text-text-tertiary text-sm font-body">No image loaded</p>
      )}
    </div>
  );
}
