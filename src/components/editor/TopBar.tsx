'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Undo2, Redo2, Download, ImagePlus } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import { useHistory } from '@/hooks/useHistory';
import IconButton from '../ui/IconButton';

export default function TopBar() {
  const filename = useEditorStore((s) => s.image.filename);
  const width = useEditorStore((s) => s.image.width);
  const height = useEditorStore((s) => s.image.height);
  const toggleExportModal = useEditorStore((s) => s.toggleExportModal);
  const clearImage = useEditorStore((s) => s.clearImage);
  const { undo, redo, canUndo, canRedo } = useHistory();

  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState(filename);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditName(filename);
  }, [filename]);

  useEffect(() => {
    if (isEditingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingName]);

  return (
    <div className="flex items-center justify-between h-12 px-4 border-b border-surface-border bg-surface flex-shrink-0">
      {/* Left: Logo */}
      <div className="flex items-center gap-4 min-w-[200px]">
        <span className="gradient-text font-display text-lg font-extrabold tracking-tight">
          PIXELPOP
        </span>
        <button
          onClick={clearImage}
          className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5"
        >
          <ImagePlus size={12} />
          New
        </button>
      </div>

      {/* Center: Filename */}
      <div className="flex items-center gap-2 text-sm">
        {isEditingName ? (
          <input
            ref={inputRef}
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={() => setIsEditingName(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setIsEditingName(false);
            }}
            className="bg-transparent text-text-primary text-sm font-mono text-center border-b border-accent-from outline-none px-2 py-0.5"
          />
        ) : (
          <button
            onClick={() => setIsEditingName(true)}
            className="text-text-secondary font-mono text-sm hover:text-text-primary transition-colors"
          >
            {filename || 'Untitled'}
          </button>
        )}
        {width > 0 && (
          <span className="text-text-tertiary text-xs font-mono">
            {width} x {height}
          </span>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 min-w-[200px] justify-end">
        <IconButton
          icon={<Undo2 size={16} />}
          label="Undo"
          onClick={undo}
          disabled={!canUndo}
        />
        <IconButton
          icon={<Redo2 size={16} />}
          label="Redo"
          onClick={redo}
          disabled={!canRedo}
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={toggleExportModal}
          className="gradient-bg rounded-full px-5 py-1.5 text-sm font-bold text-white flex items-center gap-2 ml-2"
        >
          <Download size={14} />
          Export
        </motion.button>
      </div>
    </div>
  );
}
