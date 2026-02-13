'use client';

import { motion } from 'framer-motion';
import Tooltip from './Tooltip';

interface IconButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  onMouseDown?: () => void;
  onMouseUp?: () => void;
  active?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'active' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-10 h-10',
};

export default function IconButton({
  icon,
  label,
  onClick,
  onMouseDown,
  onMouseUp,
  active,
  disabled,
  variant = 'default',
  size = 'md',
  className,
}: IconButtonProps) {
  const resolvedVariant = active ? 'active' : variant;

  const variantClasses = {
    default: 'bg-transparent hover:bg-white/5 text-text-secondary hover:text-text-primary',
    active: 'bg-white/10 gradient-text',
    danger: 'bg-transparent hover:bg-danger/10 text-danger',
  };

  return (
    <Tooltip content={label}>
      <motion.button
        whileHover={disabled ? undefined : { scale: 1.05 }}
        whileTap={disabled ? undefined : { scale: 0.95 }}
        onClick={onClick}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        disabled={disabled}
        aria-label={label}
        className={`${sizeMap[size]} rounded-xl flex items-center justify-center transition-colors ${variantClasses[resolvedVariant]} ${disabled ? 'opacity-40 pointer-events-none' : ''} ${className ?? ''}`}
      >
        {icon}
      </motion.button>
    </Tooltip>
  );
}
