'use client';

import { Eye, Minus, Plus, Maximize2 } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import IconButton from '../ui/IconButton';

export default function BottomBar() {
  const width = useEditorStore((s) => s.image.width);
  const height = useEditorStore((s) => s.image.height);
  const zoom = useEditorStore((s) => s.ui.zoom);
  const isComparing = useEditorStore((s) => s.ui.isComparing);
  const compareSplit = useEditorStore((s) => s.ui.compareSplit);
  const setZoom = useEditorStore((s) => s.setZoom);
  const setPan = useEditorStore((s) => s.setPan);
  const setComparing = useEditorStore((s) => s.setComparing);
  const setCompareSplit = useEditorStore((s) => s.setCompareSplit);

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div className="flex items-center justify-between h-10 px-4 border-t border-surface-border bg-surface flex-shrink-0 text-xs">
      {/* Left: Dimensions */}
      <div className="flex items-center min-w-[150px]">
        {width > 0 && (
          <span className="font-mono text-text-secondary">
            {width} x {height}
          </span>
        )}
      </div>

      {/* Center: Before/After */}
      <div className="flex items-center gap-2 min-w-[260px] justify-center">
        <IconButton
          icon={<Eye size={14} />}
          label="Toggle compare (\\)"
          onClick={() => setComparing(!isComparing)}
          active={isComparing}
          size="sm"
        />
        {isComparing && (
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={compareSplit}
            onChange={(e) => setCompareSplit(Number(e.target.value))}
            className="w-32"
            aria-label="Compare split position"
          />
        )}
      </div>

      {/* Right: Zoom controls */}
      <div className="flex items-center gap-1 min-w-[150px] justify-end">
        <IconButton
          icon={<Minus size={14} />}
          label="Zoom out"
          onClick={() => setZoom(zoom - 0.1)}
          size="sm"
        />
        <span className="font-mono text-text-primary w-12 text-center text-xs">
          {zoomPercent}%
        </span>
        <IconButton
          icon={<Plus size={14} />}
          label="Zoom in"
          onClick={() => setZoom(zoom + 0.1)}
          size="sm"
        />
        <IconButton
          icon={<Maximize2 size={14} />}
          label="Fit to screen"
          onClick={() => {
            setZoom(1);
            setPan(0, 0);
          }}
          size="sm"
        />
      </div>
    </div>
  );
}
