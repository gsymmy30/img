'use client';

import { useRef, useCallback, useEffect } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { renderToCanvas } from '@/engine/renderer';
import { RENDER_DEBOUNCE_MS } from '@/lib/constants';

export function useCanvasRenderer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const renderQueuedRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fitRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fitCanvasToContainer = useCallback((original: HTMLImageElement): boolean => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return false;

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    if (containerWidth === 0 || containerHeight === 0) return false;

    // Keep the canvas bitmap at source resolution for render quality,
    // and only adjust CSS size for viewport fit.
    canvas.width = original.naturalWidth;
    canvas.height = original.naturalHeight;

    const imgRatio = original.naturalWidth / original.naturalHeight;
    const containerRatio = containerWidth / containerHeight;

    let displayWidth: number;
    let displayHeight: number;

    if (imgRatio > containerRatio) {
      displayWidth = containerWidth;
      displayHeight = containerWidth / imgRatio;
    } else {
      displayHeight = containerHeight;
      displayWidth = containerHeight * imgRatio;
    }

    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;
    return true;
  }, []);

  const queueRender = useCallback((fullQuality = false) => {
    if (renderQueuedRef.current) return;
    renderQueuedRef.current = true;

    requestAnimationFrame(() => {
      renderQueuedRef.current = false;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const state = useEditorStore.getState();
      if (!state.image.original) return;

      renderToCanvas(canvas, state.image.original, state, fullQuality ? 1.0 : 0.5);
    });
  }, []);

  // Subscribe to store changes and trigger renders
  useEffect(() => {
    const unsubscribe = useEditorStore.subscribe(
      (state) => ({
        adjustments: state.adjustments,
        filter: state.filter,
        effects: state.effects,
        transform: state.transform,
        crop: state.crop,
        textLayers: state.textLayers,
        image: state.image,
      }),
      () => {
        // Queue a low-quality render immediately
        queueRender(false);

        // Debounce a full-quality render
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = setTimeout(() => {
          queueRender(true);
        }, RENDER_DEBOUNCE_MS);
      },
    );

    return () => {
      unsubscribe();
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [queueRender]);

  // Auto-fit canvas and do initial render when image loads
  useEffect(() => {
    const unsubscribe = useEditorStore.subscribe(
      (state) => state.image.original,
      (original) => {
        if (!original) return;

        const fitted = fitCanvasToContainer(original);
        if (!fitted) {
          // When layout is still settling, retry shortly so the image
          // appears without requiring user interaction.
          if (fitRetryTimerRef.current) {
            clearTimeout(fitRetryTimerRef.current);
          }
          fitRetryTimerRef.current = setTimeout(() => {
            fitCanvasToContainer(original);
            queueRender(true);
          }, 16);
        }

        // In this model, zoom 1.0 is always "fit to viewport".
        useEditorStore.getState().setZoom(1);
        useEditorStore.getState().setPan(0, 0);

        // Initial full-quality render
        queueRender(true);
      },
    );

    return unsubscribe;
  }, [fitCanvasToContainer, queueRender]);

  // Re-fit when viewport/container size changes.
  useEffect(() => {
    function handleResize() {
      const { image } = useEditorStore.getState();
      if (!image.original) return;
      fitCanvasToContainer(image.original);
      queueRender(true);
    }

    window.addEventListener('resize', handleResize);
    const container = containerRef.current;
    const observer = container
      ? new ResizeObserver(() => {
          const { image } = useEditorStore.getState();
          if (!image.original) return;
          fitCanvasToContainer(image.original);
          queueRender(true);
        })
      : null;

    if (observer && container) {
      observer.observe(container);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
      if (fitRetryTimerRef.current) {
        clearTimeout(fitRetryTimerRef.current);
      }
    };
  }, [fitCanvasToContainer, queueRender]);

  return { canvasRef, containerRef };
}
