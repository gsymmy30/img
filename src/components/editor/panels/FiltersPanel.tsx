'use client';

import { useRef, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import Slider from '../../ui/Slider';
import { FILTER_PRESETS } from '@/config/filters';
import { useEditorStore } from '@/stores/editorStore';

export default function FiltersPanel() {
  const currentFilter = useEditorStore((s) => s.filter.name);
  const filterIntensity = useEditorStore((s) => s.filter.intensity);
  const setFilter = useEditorStore((s) => s.setFilter);
  const setFilterIntensity = useEditorStore((s) => s.setFilterIntensity);
  const image = useEditorStore((s) => s.image.original);
  const thumbnailCanvasRefs = useRef<Map<string, HTMLCanvasElement>>(new Map());

  // Generate tiny thumbnails when image loads
  useEffect(() => {
    if (!image) return;

    FILTER_PRESETS.forEach((filter) => {
      const canvas = thumbnailCanvasRefs.current.get(filter.name);
      if (!canvas) return;

      const size = 80;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw center-cropped image at thumbnail size
      const minDim = Math.min(image.naturalWidth, image.naturalHeight);
      const sx = (image.naturalWidth - minDim) / 2;
      const sy = (image.naturalHeight - minDim) / 2;
      ctx.drawImage(image, sx, sy, minDim, minDim, 0, 0, size, size);

      // Apply simple CSS-like filter effect for preview
      if (filter.name !== 'Original') {
        const adj = filter.adjustments;
        // Use simple canvas filter for preview
        let cssFilter = '';
        if (adj.brightness) cssFilter += `brightness(${1 + (adj.brightness || 0) / 100}) `;
        if (adj.contrast) cssFilter += `contrast(${1 + (adj.contrast || 0) / 100}) `;
        if (adj.saturation !== undefined) cssFilter += `saturate(${1 + (adj.saturation || 0) / 100}) `;

        if (cssFilter) {
          ctx.filter = cssFilter.trim();
          ctx.drawImage(canvas, 0, 0);
          ctx.filter = 'none';
        }

        // Apply color overlay if present
        if (filter.colorOverlay) {
          const { r, g, b, a } = filter.colorOverlay;
          ctx.fillStyle = `rgba(${r},${g},${b},${a * 2})`;
          ctx.fillRect(0, 0, size, size);
        }
      }
    });
  }, [image]);

  return (
    <div className="px-4 py-3">
      <h3 className="font-display text-sm font-bold text-text-primary mb-3">Filters</h3>

      {/* Intensity slider */}
      <div className="mb-4">
        <Slider
          label="Intensity"
          value={filterIntensity}
          min={0}
          max={100}
          defaultValue={100}
          onChange={setFilterIntensity}
        />
      </div>

      {/* Filter grid */}
      <div className="grid grid-cols-3 gap-2">
        {FILTER_PRESETS.map((filter) => (
          <motion.button
            key={filter.name}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setFilter(filter.name)}
            className={`
              flex flex-col items-center gap-1 p-1 rounded-xl transition-all duration-200
              ${currentFilter === filter.name
                ? 'ring-2 ring-accent-from bg-white/5'
                : 'hover:bg-white/[0.03]'
              }
            `}
          >
            <canvas
              ref={(el) => {
                if (el) thumbnailCanvasRefs.current.set(filter.name, el);
              }}
              width={80}
              height={80}
              className="w-full aspect-square rounded-lg bg-surface object-cover"
            />
            <span className={`text-[10px] truncate w-full text-center ${
              currentFilter === filter.name
                ? 'text-text-primary font-bold'
                : 'text-text-secondary'
            }`}>
              {filter.name}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
