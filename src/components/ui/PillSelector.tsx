'use client';

import { motion } from 'framer-motion';

interface PillSelectorProps<T extends string> {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export default function PillSelector<T extends string>({
  options,
  value,
  onChange,
  className,
}: PillSelectorProps<T>) {
  return (
    <div className={`flex flex-row gap-1 ${className ?? ''}`}>
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className="relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
          >
            {isActive && (
              <motion.div
                layoutId="pill-indicator"
                className="absolute inset-0 gradient-bg rounded-full z-0"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span
              className={`relative z-10 ${
                isActive
                  ? 'text-white font-bold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
