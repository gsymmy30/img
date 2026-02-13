'use client';

import { useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Slider from '../../ui/Slider';
import { ADJUSTMENT_DEFINITIONS, ADJUSTMENT_GROUPS } from '@/lib/constants';
import { AdjustmentGroup } from '@/lib/types';
import { useEditorStore } from '@/stores/editorStore';

export default function AdjustPanel() {
  const adjustments = useEditorStore((s) => s.adjustments);
  const setAdjustment = useEditorStore((s) => s.setAdjustment);
  const resetAdjustments = useEditorStore((s) => s.resetAdjustments);

  const [collapsedGroups, setCollapsedGroups] = useState<Set<AdjustmentGroup>>(new Set());

  const toggleGroup = (group: AdjustmentGroup) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) {
        next.delete(group);
      } else {
        next.add(group);
      }
      return next;
    });
  };

  return (
    <div className="px-4 py-3">
      {ADJUSTMENT_GROUPS.map((group) => {
        const isCollapsed = collapsedGroups.has(group);
        const defs = ADJUSTMENT_DEFINITIONS.filter((def) => def.group === group);

        return (
          <div key={group}>
            <button
              onClick={() => toggleGroup(group)}
              className="flex items-center justify-between w-full py-2"
            >
              <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                {group}
              </span>
              <ChevronDown
                size={14}
                className="text-text-secondary transition-transform duration-200"
                style={{ transform: isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>

            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 pb-3">
                    {defs.map((def) => (
                      <Slider
                        key={def.key}
                        label={def.label}
                        value={adjustments[def.key]}
                        min={def.min}
                        max={def.max}
                        step={def.step}
                        defaultValue={def.default}
                        gradient={def.gradient}
                        onChange={(v) => setAdjustment(def.key, v)}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      <button
        onClick={() => resetAdjustments()}
        className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-danger transition-colors py-3"
      >
        <RotateCcw size={12} />
        Reset All
      </button>
    </div>
  );
}
