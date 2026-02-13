'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import { useDragDrop } from '@/hooks/useDragDrop';
import {
  loadPersistedSession,
  clearPersistedSession,
} from '@/lib/session';

export default function UploadScreen() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadImage = useEditorStore((s) => s.loadImage);
  const restoreSession = useEditorStore((s) => s.restoreSession);
  const { isDragging, dragHandlers } = useDragDrop();
  const [hasSavedSession, setHasSavedSession] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHasSavedSession(!!loadPersistedSession());
      setIsHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImage(file);
  };

  const handleResume = () => {
    const session = loadPersistedSession();
    if (!session) return;
    restoreSession(session);
  };

  const handleDiscard = () => {
    clearPersistedSession();
    setHasSavedSession(false);
  };

  return (
    <div
      className="h-screen w-screen flex flex-col items-center justify-center bg-surface"
      {...dragHandlers}
    >
      {/* Logo */}
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="gradient-text font-display text-4xl font-extrabold tracking-tight mb-12"
      >
        PIXELPOP
      </motion.h1>

      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative cursor-pointer rounded-3xl p-16 flex flex-col items-center justify-center
          min-w-[400px] min-h-[300px] transition-all duration-300
          ${isDragging
            ? 'border-2 border-solid border-accent-from scale-[1.02] bg-accent-from/5'
            : 'border-2 border-dashed border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
          }
        `}
      >
        {/* Animated gradient glow behind */}
        <div className="absolute inset-0 rounded-3xl opacity-20 animate-breathe"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(255,107,107,0.15) 0%, transparent 70%)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <ImagePlus className="w-12 h-12 text-text-tertiary mb-4" strokeWidth={1.5} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="font-display text-xl font-bold text-text-primary mb-2"
        >
          Drop your photo here
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <span className="text-text-secondary text-sm">or </span>
          <span className="text-accent-from text-sm underline underline-offset-2 hover:text-accent-to transition-colors">
            browse files
          </span>
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="text-text-tertiary text-xs mt-4"
        >
          {"let's make it pop"}
        </motion.p>
      </motion.div>

      {/* Supported formats */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="text-text-tertiary text-xs mt-6"
      >
        Supports JPEG, PNG, WebP, TIFF
      </motion.p>

      {isHydrated && hasSavedSession && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.7 }}
          className="mt-4 flex items-center gap-2"
        >
          <button
            onClick={handleResume}
            className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/12 text-xs font-medium text-text-primary transition-colors"
          >
            Resume previous edit
          </button>
          <button
            onClick={handleDiscard}
            className="px-3 py-1.5 rounded-lg bg-transparent hover:bg-white/5 text-xs font-medium text-text-secondary transition-colors"
          >
            Discard
          </button>
        </motion.div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/tiff"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
