'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  defaultValue?: number;
  onChange: (value: number) => void;
  onChangeEnd?: () => void;
  gradient?: [string, string];
  className?: string;
}

export default function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  defaultValue = 0,
  onChange,
  onChangeEnd,
  gradient,
  className,
}: SliderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const fillPercent = ((value - min) / (max - min)) * 100;

  const fromColor = gradient ? gradient[0] : 'var(--color-accent-from)';
  const toColor = gradient ? gradient[1] : 'var(--color-accent-to)';

  const trackStyle = {
    background: `linear-gradient(to right, ${fromColor}, ${toColor} ${fillPercent}%, rgba(255,255,255,0.1) ${fillPercent}%)`,
  };

  const handleDoubleClickValue = useCallback(() => {
    setEditValue(String(value));
    setIsEditing(true);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const commitEdit = useCallback(() => {
    const parsed = parseFloat(editValue);
    if (!isNaN(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
      onChangeEnd?.();
    }
    setIsEditing(false);
  }, [editValue, min, max, onChange, onChangeEnd]);

  const handleEditKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') commitEdit();
      if (e.key === 'Escape') setIsEditing(false);
    },
    [commitEdit],
  );

  const handleDoubleClickTrack = useCallback(() => {
    onChange(defaultValue);
    onChangeEnd?.();
  }, [defaultValue, onChange, onChangeEnd]);

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(parseFloat(e.target.value));
    },
    [onChange],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      const amount = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        onChange(Math.min(max, value + amount * step));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        onChange(Math.max(min, value - amount * step));
      }
    },
    [value, min, max, step, onChange],
  );

  const handlePointerUp = useCallback(() => {
    onChangeEnd?.();
  }, [onChangeEnd]);

  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ''}`}>
      <div className="flex items-center justify-between">
        <span className="font-body text-text-secondary font-medium text-sm">{label}</span>
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleEditKeyDown}
            className="w-12 bg-white/10 rounded px-1 py-0.5 font-mono text-text-primary font-bold text-sm text-right outline-none focus:ring-1 focus:ring-accent-from"
          />
        ) : (
          <span
            className="font-mono text-text-primary font-bold text-sm cursor-default select-none"
            onDoubleClick={handleDoubleClickValue}
          >
            {value}
          </span>
        )}
      </div>
      <div onDoubleClick={handleDoubleClickTrack}>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleInput}
          onMouseUp={handlePointerUp}
          onTouchEnd={handlePointerUp}
          onKeyDown={handleKeyDown}
          aria-label={label}
          role="slider"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          className="w-full"
          style={trackStyle}
        />
      </div>
    </div>
  );
}
