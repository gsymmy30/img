'use client';

import { Plus, Trash2, Bold, Italic, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEditorStore } from '@/stores/editorStore';
import Slider from '../../ui/Slider';
import ColorPicker from '../../ui/ColorPicker';
import { AVAILABLE_FONTS } from '@/lib/constants';

export default function TextPanel() {
  const textLayers = useEditorStore((s) => s.textLayers);
  const addTextLayer = useEditorStore((s) => s.addTextLayer);
  const updateTextLayer = useEditorStore((s) => s.updateTextLayer);
  const removeTextLayer = useEditorStore((s) => s.removeTextLayer);

  return (
    <div className="px-4 py-3">
      <h3 className="font-display text-sm font-bold text-text-primary mb-3">Text</h3>

      {/* Add Text Button */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={addTextLayer}
        className="w-full gradient-bg rounded-xl py-2.5 text-sm font-bold text-white flex items-center justify-center gap-2 mb-4"
      >
        <Plus size={16} />
        Add Text
      </motion.button>

      {/* Text Layers List */}
      <AnimatePresence>
        {textLayers.map((layer) => (
          <motion.div
            key={layer.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white/5 rounded-xl p-3 mb-2 relative"
          >
            {/* Delete button */}
            <button
              onClick={() => removeTextLayer(layer.id)}
              className="absolute top-2 right-2 text-text-tertiary hover:text-danger transition-colors p-1"
              aria-label="Delete text layer"
            >
              <Trash2 size={12} />
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={layer.text}
              onChange={(e) => updateTextLayer(layer.id, { text: e.target.value })}
              className="w-full bg-transparent border-b border-surface-border text-sm text-text-primary font-body pb-1 mb-3 outline-none focus:border-accent-from transition-colors pr-6"
              placeholder="Enter text..."
            />

            {/* Font Picker */}
            <select
              value={layer.font}
              onChange={(e) => updateTextLayer(layer.id, { font: e.target.value })}
              className="w-full bg-surface-raised text-sm text-text-primary rounded-lg px-2 py-1.5 mb-3 outline-none border border-surface-border focus:border-accent-from transition-colors"
            >
              {AVAILABLE_FONTS.map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
            </select>

            {/* Size */}
            <Slider
              label="Size"
              value={layer.size}
              min={12}
              max={200}
              defaultValue={32}
              onChange={(v) => updateTextLayer(layer.id, { size: v })}
            />

            {/* Color */}
            <div className="flex items-center gap-2 my-2">
              <span className="text-xs text-text-secondary font-medium">Color</span>
              <ColorPicker
                color={layer.color}
                onChange={(c) => updateTextLayer(layer.id, { color: c })}
              />
            </div>

            {/* Style toggles */}
            <div className="flex items-center gap-1 mb-2">
              <button
                onClick={() => updateTextLayer(layer.id, { bold: !layer.bold })}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                  layer.bold ? 'bg-white/10 text-text-primary' : 'text-text-tertiary hover:text-text-secondary'
                }`}
                aria-label="Bold"
              >
                <Bold size={14} />
              </button>
              <button
                onClick={() => updateTextLayer(layer.id, { italic: !layer.italic })}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                  layer.italic ? 'bg-white/10 text-text-primary' : 'text-text-tertiary hover:text-text-secondary'
                }`}
                aria-label="Italic"
              >
                <Italic size={14} />
              </button>
              <div className="w-px h-5 bg-surface-border mx-1" />
              <button
                onClick={() => updateTextLayer(layer.id, { align: 'left' })}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                  layer.align === 'left' ? 'bg-white/10 text-text-primary' : 'text-text-tertiary hover:text-text-secondary'
                }`}
                aria-label="Align left"
              >
                <AlignLeft size={14} />
              </button>
              <button
                onClick={() => updateTextLayer(layer.id, { align: 'center' })}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                  layer.align === 'center' ? 'bg-white/10 text-text-primary' : 'text-text-tertiary hover:text-text-secondary'
                }`}
                aria-label="Align center"
              >
                <AlignCenter size={14} />
              </button>
              <button
                onClick={() => updateTextLayer(layer.id, { align: 'right' })}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                  layer.align === 'right' ? 'bg-white/10 text-text-primary' : 'text-text-tertiary hover:text-text-secondary'
                }`}
                aria-label="Align right"
              >
                <AlignRight size={14} />
              </button>
            </div>

            {/* Opacity */}
            <Slider
              label="Opacity"
              value={layer.opacity}
              min={0}
              max={100}
              defaultValue={100}
              onChange={(v) => updateTextLayer(layer.id, { opacity: v })}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {textLayers.length === 0 && (
        <p className="text-text-tertiary text-xs text-center py-6">
          No text layers yet. Click &ldquo;Add Text&rdquo; to get started.
        </p>
      )}
    </div>
  );
}
