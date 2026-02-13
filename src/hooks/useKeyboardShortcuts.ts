'use client';

import { useEffect } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { FILTER_PRESETS } from '@/config/filters';

function isInputTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  if (tagName === 'input' || tagName === 'textarea') return true;
  if (target.isContentEditable) return true;
  return false;
}

export function useKeyboardShortcuts() {
  useEffect(() => {
    const isMac = navigator.platform.toUpperCase().includes('MAC');

    function handleKeyDown(e: KeyboardEvent) {
      const mod = isMac ? e.metaKey : e.ctrlKey;
      const store = useEditorStore.getState();
      const key = e.key.toLowerCase();

      // Mod-key shortcuts
      if (mod) {
        if (key === 'z' && e.shiftKey) {
          e.preventDefault();
          store.redo();
          return;
        }
        if (key === 'z') {
          e.preventDefault();
          store.undo();
          return;
        }
        if (key === 's') {
          e.preventDefault();
          store.toggleExportModal();
          return;
        }
        if (key === '0') {
          e.preventDefault();
          store.setZoom(1);
          store.setPan(0, 0);
          return;
        }
        if (key === '=' || key === '+') {
          e.preventDefault();
          store.setZoom(store.ui.zoom + 0.1);
          return;
        }
        if (key === '-') {
          e.preventDefault();
          store.setZoom(store.ui.zoom - 0.1);
          return;
        }
      }

      // Non-mod shortcuts (skip if typing in an input)
      if (isInputTarget(e.target)) return;

      if (key === '[') {
        const filterNames = FILTER_PRESETS.map((f) => f.name);
        const currentIdx = filterNames.indexOf(store.filter.name);
        const prevIdx = currentIdx <= 0 ? filterNames.length - 1 : currentIdx - 1;
        store.setFilter(filterNames[prevIdx]);
        return;
      }

      if (key === ']') {
        const filterNames = FILTER_PRESETS.map((f) => f.name);
        const currentIdx = filterNames.indexOf(store.filter.name);
        const nextIdx = currentIdx >= filterNames.length - 1 ? 0 : currentIdx + 1;
        store.setFilter(filterNames[nextIdx]);
        return;
      }

      if (key === '\\') {
        store.setComparing(!store.ui.isComparing);
        return;
      }

      if (key === 'r') {
        store.resetAdjustments();
        return;
      }

      if (key === 'c') {
        store.setActiveTab('crop');
        return;
      }

      if (key === '?' && e.shiftKey) {
        store.toggleShortcuts();
        return;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
