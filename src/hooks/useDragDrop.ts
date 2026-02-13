'use client';

import { useState, useCallback, useRef } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { ACCEPTED_IMAGE_TYPES } from '@/lib/constants';

export function useDragDrop() {
  const [isDragging, setIsDragging] = useState(false);
  const dragCounterRef = useRef(0);

  const onDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current += 1;
    setIsDragging(true);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (!file) return;

    if (ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      useEditorStore.getState().loadImage(file);
    } else {
      console.warn(
        `Unsupported file type: ${file.type}. Accepted types: ${ACCEPTED_IMAGE_TYPES.join(', ')}`,
      );
    }
  }, []);

  const dragHandlers = { onDragEnter, onDragOver, onDragLeave, onDrop };

  return { isDragging, dragHandlers };
}

export function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0];
  if (!file) return;

  if (ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    useEditorStore.getState().loadImage(file);
  } else {
    console.warn(
      `Unsupported file type: ${file.type}. Accepted types: ${ACCEPTED_IMAGE_TYPES.join(', ')}`,
    );
  }
}
