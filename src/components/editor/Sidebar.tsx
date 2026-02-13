'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, Sparkles, Crop, Palette, Type } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import { ActiveTab } from '@/lib/types';
import AdjustPanel from './panels/AdjustPanel';
import FiltersPanel from './panels/FiltersPanel';
import CropPanel from './panels/CropPanel';
import EffectsPanel from './panels/EffectsPanel';
import TextPanel from './panels/TextPanel';

const tabs: { id: ActiveTab; icon: React.ReactNode; label: string }[] = [
  { id: 'adjust', icon: <SlidersHorizontal size={18} />, label: 'Adjust' },
  { id: 'filters', icon: <Sparkles size={18} />, label: 'Filters' },
  { id: 'crop', icon: <Crop size={18} />, label: 'Crop' },
  { id: 'effects', icon: <Palette size={18} />, label: 'Effects' },
  { id: 'text', icon: <Type size={18} />, label: 'Text' },
];

const panelComponents: Record<ActiveTab, React.ComponentType> = {
  adjust: AdjustPanel,
  filters: FiltersPanel,
  crop: CropPanel,
  effects: EffectsPanel,
  text: TextPanel,
};

export default function Sidebar() {
  const activeTab = useEditorStore((s) => s.ui.activeTab);
  const setActiveTab = useEditorStore((s) => s.setActiveTab);
  const ActivePanel = panelComponents[activeTab];

  return (
    <div className="flex h-full flex-shrink-0">
      {/* Tab Rail */}
      <div className="w-14 flex flex-col items-center py-3 gap-1 bg-surface border-r border-surface-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              w-11 h-11 flex flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-200
              ${activeTab === tab.id
                ? 'bg-white/10 text-white'
                : 'text-text-tertiary hover:text-text-secondary hover:bg-white/[0.03]'
              }
            `}
            aria-label={tab.label}
          >
            {tab.icon}
            <span className="text-[9px] font-medium leading-none">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Active Panel */}
      <div className="w-[268px] border-r border-surface-border bg-surface-raised overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="h-full"
          >
            <ActivePanel />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
