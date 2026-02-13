'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Copy, Check } from 'lucide-react';
import Modal from '../ui/Modal';
import PillSelector from '../ui/PillSelector';
import Slider from '../ui/Slider';
import { useEditorStore } from '@/stores/editorStore';
import { exportImage, downloadBlob, copyToClipboard } from '@/engine/export';
import { EXPORT_FORMATS } from '@/lib/constants';
import { ExportFormat } from '@/lib/types';
import { formatFileSize } from '@/lib/utils';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('jpeg');
  const [quality, setQuality] = useState(92);
  const [scale, setScale] = useState('1');
  const [isExporting, setIsExporting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [estimatedSize, setEstimatedSize] = useState<string>('');

  const filename = useEditorStore((s) => s.image.filename);

  const scaleOptions = [
    { label: '0.5x', value: '0.5' },
    { label: '1x', value: '1' },
    { label: '2x', value: '2' },
  ];

  // Estimate file size when settings change
  useEffect(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const mimeType = format === 'jpeg' ? 'image/jpeg' : format === 'png' ? 'image/png' : 'image/webp';
    const q = format === 'png' ? undefined : quality / 100;

    canvas.toBlob((blob) => {
      if (blob) {
        const scaledSize = blob.size * parseFloat(scale) * parseFloat(scale);
        setEstimatedSize(formatFileSize(scaledSize));
      }
    }, mimeType, q);
  }, [format, quality, scale]);

  const getCanvas = () => document.querySelector('canvas') as HTMLCanvasElement | null;

  const handleDownload = async () => {
    const canvas = getCanvas();
    if (!canvas) return;

    setIsExporting(true);
    try {
      const blob = await exportImage(canvas, format, quality / 100, parseFloat(scale));
      const ext = format === 'jpeg' ? 'jpg' : format;
      const name = filename.replace(/\.[^/.]+$/, '') || 'pixelpop-export';
      downloadBlob(blob, `${name}.${ext}`);
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 2000);
    } catch (err) {
      console.error('Export failed:', err);
    }
    setIsExporting(false);
  };

  const handleCopy = async () => {
    const canvas = getCanvas();
    if (!canvas) return;

    try {
      const blob = await exportImage(canvas, 'png', 1, parseFloat(scale));
      await copyToClipboard(blob);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Image">
      <div className="space-y-5">
        {/* Format */}
        <div>
          <p className="text-xs text-text-secondary font-medium mb-2">Format</p>
          <PillSelector
            options={EXPORT_FORMATS}
            value={format}
            onChange={(v) => setFormat(v as ExportFormat)}
          />
        </div>

        {/* Quality (for JPEG and WebP) */}
        {format !== 'png' && (
          <Slider
            label="Quality"
            value={quality}
            min={1}
            max={100}
            defaultValue={92}
            onChange={setQuality}
          />
        )}

        {/* Resolution */}
        <div>
          <p className="text-xs text-text-secondary font-medium mb-2">Resolution</p>
          <PillSelector
            options={scaleOptions}
            value={scale}
            onChange={setScale}
          />
        </div>

        {/* Estimated Size */}
        {estimatedSize && (
          <p className="text-xs font-mono text-text-secondary">
            Estimated size: {estimatedSize}
          </p>
        )}

        {/* Download Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleDownload}
          disabled={isExporting}
          className="w-full gradient-bg rounded-xl py-3 text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                key="success"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="flex items-center gap-2"
              >
                <Check size={16} />
                Downloaded!
              </motion.div>
            ) : (
              <motion.div
                key="download"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="flex items-center gap-2"
              >
                <Download size={16} />
                {isExporting ? 'Exporting...' : 'Download'}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Copy to Clipboard */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCopy}
          className="w-full bg-white/5 hover:bg-white/10 rounded-xl py-3 text-sm font-medium text-text-primary flex items-center justify-center gap-2 transition-colors"
        >
          {isCopied ? (
            <>
              <Check size={16} className="text-success" />
              Copied!
            </>
          ) : (
            <>
              <Copy size={16} />
              Copy to Clipboard
            </>
          )}
        </motion.button>
      </div>
    </Modal>
  );
}
