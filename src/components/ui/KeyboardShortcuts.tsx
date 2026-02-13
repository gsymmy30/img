'use client';

import { useMemo } from 'react';
import Modal from './Modal';
import { KEYBOARD_SHORTCUTS } from '@/lib/constants';

interface KeyboardShortcutsProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function KeyboardShortcuts({ isOpen, onClose }: KeyboardShortcutsProps) {
  const isMac = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  }, []);

  const formatLabel = (label: string) => {
    if (isMac) {
      return label.replace('Ctrl', '\u2318');
    }
    return label;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Keyboard Shortcuts">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {KEYBOARD_SHORTCUTS.map((shortcut) => (
          <div key={shortcut.key} className="flex items-center gap-3">
            <kbd className="font-mono text-xs bg-white/10 rounded-lg px-2 py-1 text-text-secondary border border-surface-border whitespace-nowrap">
              {formatLabel(shortcut.label)}
            </kbd>
            <span className="text-sm text-text-primary">{shortcut.description}</span>
          </div>
        ))}
      </div>
    </Modal>
  );
}
