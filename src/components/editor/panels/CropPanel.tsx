'use client';

import { RotateCw, RotateCcw, FlipHorizontal2, FlipVertical2, Check, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEditorStore } from '@/stores/editorStore';
import PillSelector from '../../ui/PillSelector';
import Slider from '../../ui/Slider';
import IconButton from '../../ui/IconButton';
import { ASPECT_RATIOS } from '@/lib/constants';

export default function CropPanel() {
  const crop = useEditorStore((s) => s.crop);
  const transform = useEditorStore((s) => s.transform);
  const setCrop = useEditorStore((s) => s.setCrop);
  const applyCrop = useEditorStore((s) => s.applyCrop);
  const setTransform = useEditorStore((s) => s.setTransform);

  // Aspect ratio options for PillSelector
  const aspectOptions = ASPECT_RATIOS.map((ar) => ({
    label: ar.label,
    value: ar.value ?? 'free',
  }));

  return (
    <div className="px-4 py-3 space-y-5">
      <h3 className="font-display text-sm font-bold text-text-primary">Crop & Transform</h3>

      {/* Aspect Ratio */}
      <div>
        <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">
          Aspect Ratio
        </p>
        <div className="flex flex-wrap gap-1">
          <PillSelector
            options={aspectOptions}
            value={crop.aspectRatio ?? 'free'}
            onChange={(v) => setCrop({ aspectRatio: v === 'free' ? null : v, active: true })}
          />
        </div>
      </div>

      {/* Rotation */}
      <div>
        <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">
          Rotation
        </p>
        <Slider
          label="Angle"
          value={transform.rotation}
          min={-180}
          max={180}
          step={1}
          defaultValue={0}
          onChange={(v) => setTransform({ rotation: v })}
        />
        <div className="flex gap-2 mt-2">
          <IconButton
            icon={<RotateCcw size={16} />}
            label="Rotate 90° CCW"
            onClick={() => setTransform({ rotation: transform.rotation - 90 })}
          />
          <IconButton
            icon={<RotateCw size={16} />}
            label="Rotate 90° CW"
            onClick={() => setTransform({ rotation: transform.rotation + 90 })}
          />
        </div>
      </div>

      {/* Straighten */}
      <div>
        <Slider
          label="Straighten"
          value={transform.rotation % 45}
          min={-45}
          max={45}
          step={0.1}
          defaultValue={0}
          onChange={(v) => {
            const base = Math.round(transform.rotation / 90) * 90;
            setTransform({ rotation: base + v });
          }}
        />
      </div>

      {/* Flip */}
      <div>
        <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">
          Flip
        </p>
        <div className="flex gap-2">
          <IconButton
            icon={<FlipHorizontal2 size={16} />}
            label="Flip Horizontal"
            onClick={() => setTransform({ flipH: !transform.flipH })}
            active={transform.flipH}
          />
          <IconButton
            icon={<FlipVertical2 size={16} />}
            label="Flip Vertical"
            onClick={() => setTransform({ flipV: !transform.flipV })}
            active={transform.flipV}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={applyCrop}
          className="flex-1 gradient-bg rounded-xl py-2 text-sm font-bold text-white flex items-center justify-center gap-2"
        >
          <Check size={14} />
          Apply
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setCrop({ active: false, x: 0, y: 0, width: 0, height: 0, aspectRatio: null })}
          className="flex-1 bg-white/5 hover:bg-white/10 rounded-xl py-2 text-sm font-medium text-text-primary flex items-center justify-center gap-2 transition-colors"
        >
          <X size={14} />
          Cancel
        </motion.button>
      </div>
    </div>
  );
}
