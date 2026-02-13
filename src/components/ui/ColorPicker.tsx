'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  className?: string;
}

const PRESET_COLORS = [
  '#FFFFFF',
  '#000000',
  '#FF4757',
  '#FF6348',
  '#FECA57',
  '#2ED573',
  '#18DCFF',
  '#3742FA',
  '#A855F7',
  '#E879F9',
];

export default function ColorPicker({ color, onChange, className }: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [hexInput, setHexInput] = useState(color);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHexInput(color);
  }, [color]);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setOpen(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open, handleClickOutside]);

  const commitHex = useCallback(() => {
    const hex = hexInput.startsWith('#') ? hexInput : `#${hexInput}`;
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      onChange(hex);
    } else {
      setHexInput(color);
    }
  }, [hexInput, color, onChange]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className ?? ''}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-6 h-6 rounded-lg border border-surface-border cursor-pointer"
        style={{ backgroundColor: color }}
        aria-label="Pick color"
      />
      {open && (
        <div className="absolute z-50 mt-2 left-0 glass rounded-xl p-3 flex flex-col gap-2 w-48">
          <input
            type="color"
            value={color}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-24 rounded-lg cursor-pointer border-0 bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0"
          />
          <input
            type="text"
            value={hexInput}
            onChange={(e) => setHexInput(e.target.value)}
            onBlur={commitHex}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitHex();
            }}
            className="w-full font-mono text-sm bg-white/10 rounded-lg px-2 py-1 text-text-primary outline-none focus:ring-1 focus:ring-accent-from"
          />
          <div className="grid grid-cols-5 gap-1.5">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => onChange(c)}
                className="w-6 h-6 rounded-md border border-surface-border cursor-pointer hover:scale-110 transition-transform"
                style={{ backgroundColor: c }}
                aria-label={c}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
