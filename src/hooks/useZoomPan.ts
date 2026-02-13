'use client';

import { useCallback, useRef, useEffect } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { ZOOM_MIN, ZOOM_MAX } from '@/lib/constants';
import { clamp } from '@/lib/utils';

interface ZoomPanHandlers {
  handleWheel: (e: React.WheelEvent) => void;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseUp: () => void;
}

export function useZoomPan(
  containerRef: React.RefObject<HTMLDivElement | null>,
): ZoomPanHandlers {
  const WHEEL_DEADZONE = 0.8;
  const WHEEL_SENSITIVITY = 0.0012;
  const isPanningRef = useRef(false);
  const isSpaceHeldRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startPanXRef = useRef(0);
  const startPanYRef = useRef(0);

  // Track space key for pan mode
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.code === 'Space' && !e.repeat) {
        isSpaceHeldRef.current = true;
      }
    }
    function handleKeyUp(e: KeyboardEvent) {
      if (e.code === 'Space') {
        isSpaceHeldRef.current = false;
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      // Only zoom on intentional gestures (pinch / modifier + wheel).
      if (!e.ctrlKey && !e.metaKey) return;

      e.preventDefault();
      const container = containerRef.current;
      if (!container) return;

      const store = useEditorStore.getState();
      const rect = container.getBoundingClientRect();

      // Cursor position relative to container
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;

      const oldZoom = store.ui.zoom;
      const delta = -e.deltaY;
      if (Math.abs(delta) < WHEEL_DEADZONE) return;
      const scaleFactor = Math.exp(delta * WHEEL_SENSITIVITY);
      const newZoom = clamp(oldZoom * scaleFactor, ZOOM_MIN, ZOOM_MAX);
      if (Math.abs(newZoom - oldZoom) < 0.001) return;

      // Adjust pan to keep the point under cursor stable
      const zoomRatio = newZoom / oldZoom;
      const containerCenterX = rect.width / 2;
      const containerCenterY = rect.height / 2;

      const offsetX = cursorX - containerCenterX;
      const offsetY = cursorY - containerCenterY;

      const newPanX = store.ui.panX - offsetX * (zoomRatio - 1);
      const newPanY = store.ui.panY - offsetY * (zoomRatio - 1);

      store.setZoom(newZoom);
      store.setPan(newPanX, newPanY);
    },
    [containerRef],
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // Start panning with space held or middle mouse button
      if (isSpaceHeldRef.current || e.button === 1) {
        e.preventDefault();
        isPanningRef.current = true;
        startXRef.current = e.clientX;
        startYRef.current = e.clientY;
        const store = useEditorStore.getState();
        startPanXRef.current = store.ui.panX;
        startPanYRef.current = store.ui.panY;
      }
    },
    [],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isPanningRef.current) return;

      const deltaX = e.clientX - startXRef.current;
      const deltaY = e.clientY - startYRef.current;
      const store = useEditorStore.getState();

      store.setPan(
        startPanXRef.current + deltaX,
        startPanYRef.current + deltaY,
      );
    },
    [],
  );

  const handleMouseUp = useCallback(() => {
    isPanningRef.current = false;
  }, []);

  return { handleWheel, handleMouseDown, handleMouseMove, handleMouseUp };
}
