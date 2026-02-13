'use client';

import { useEffect, useRef } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { savePersistedSession, clearPersistedSession } from '@/lib/session';
import { PersistedSession } from '@/lib/types';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import Canvas from './Canvas';
import BottomBar from './BottomBar';
import ExportModal from '../export/ExportModal';
import KeyboardShortcuts from '../ui/KeyboardShortcuts';

export default function Editor() {
  useKeyboardShortcuts();
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showExportModal = useEditorStore((s) => s.ui.showExportModal);
  const showShortcuts = useEditorStore((s) => s.ui.showShortcuts);
  const toggleExportModal = useEditorStore((s) => s.toggleExportModal);
  const toggleShortcuts = useEditorStore((s) => s.toggleShortcuts);

  useEffect(() => {
    const unsubscribe = useEditorStore.subscribe(
      (state) => ({
        image: {
          src: state.image.src,
          width: state.image.width,
          height: state.image.height,
          filename: state.image.filename,
        },
        adjustments: state.adjustments,
        filter: state.filter,
        crop: state.crop,
        transform: state.transform,
        effects: state.effects,
        textLayers: state.textLayers,
      }),
      (snapshot) => {
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
        }

        saveTimerRef.current = setTimeout(() => {
          if (!snapshot.image.src) {
            clearPersistedSession();
            return;
          }

          const session: PersistedSession = {
            version: 1,
            savedAt: Date.now(),
            image: { ...snapshot.image, src: snapshot.image.src },
            adjustments: { ...snapshot.adjustments },
            filter: { ...snapshot.filter },
            crop: { ...snapshot.crop },
            transform: { ...snapshot.transform },
            effects: {
              hsl: Object.fromEntries(
                Object.entries(snapshot.effects.hsl).map(([k, v]) => [k, { ...v }])
              ) as PersistedSession['effects']['hsl'],
              curve: { points: snapshot.effects.curve.points.map((p) => [...p] as [number, number]) },
              splitTone: {
                highlights: { ...snapshot.effects.splitTone.highlights },
                shadows: { ...snapshot.effects.splitTone.shadows },
                balance: snapshot.effects.splitTone.balance,
              },
            },
            textLayers: snapshot.textLayers.map((layer) => ({ ...layer })),
          };

          savePersistedSession(session);
        }, 300);
      },
    );

    return () => {
      unsubscribe();
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-screen bg-surface overflow-hidden">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <Canvas />
      </div>
      <BottomBar />
      {showExportModal && (
        <ExportModal isOpen={showExportModal} onClose={toggleExportModal} />
      )}
      {showShortcuts && (
        <KeyboardShortcuts isOpen={showShortcuts} onClose={toggleShortcuts} />
      )}
    </div>
  );
}
