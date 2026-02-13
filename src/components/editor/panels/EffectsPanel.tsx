'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import Slider from '../../ui/Slider';
import ColorPicker from '../../ui/ColorPicker';
import { HSL_CHANNEL_NAMES, HSL_CHANNEL_COLORS } from '@/lib/constants';
import { HSLChannelName } from '@/lib/types';

export default function EffectsPanel() {
  const effects = useEditorStore((s) => s.effects);
  const setEffect = useEditorStore((s) => s.setEffect);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    hsl: true,
    curve: false,
    splitTone: false,
  });

  const [expandedChannels, setExpandedChannels] = useState<Record<string, boolean>>({});

  const toggleSection = (key: string) => {
    setExpandedSections((s) => ({ ...s, [key]: !s[key] }));
  };

  const toggleChannel = (name: string) => {
    setExpandedChannels((s) => ({ ...s, [name]: !s[name] }));
  };

  // Curve drawing
  const curvePoints = effects.curve.points;
  const curvePath = curvePoints.length >= 2
    ? `M ${curvePoints.map(([x, y]) => `${(x / 255) * 180 + 10} ${180 - (y / 255) * 180 + 10}`).join(' L ')}`
    : '';

  return (
    <div className="px-4 py-3 space-y-4">
      <h3 className="font-display text-sm font-bold text-text-primary">Effects</h3>

      {/* HSL Section */}
      <div>
        <button
          onClick={() => toggleSection('hsl')}
          className="flex items-center justify-between w-full py-2"
        >
          <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            HSL Color
          </span>
          <ChevronDown
            size={14}
            className={`text-text-tertiary transition-transform duration-200 ${
              expandedSections.hsl ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence>
          {expandedSections.hsl && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              {HSL_CHANNEL_NAMES.map((name: HSLChannelName) => (
                <div key={name} className="mb-1">
                  <button
                    onClick={() => toggleChannel(name)}
                    className="flex items-center gap-2 w-full py-1.5 hover:bg-white/[0.02] rounded-lg px-1 transition-colors"
                  >
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: HSL_CHANNEL_COLORS[name] }}
                    />
                    <span className="text-xs text-text-primary font-medium">{name}</span>
                    <ChevronDown
                      size={12}
                      className={`text-text-tertiary ml-auto transition-transform duration-200 ${
                        expandedChannels[name] ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {expandedChannels[name] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden pl-5 space-y-1"
                      >
                        <Slider
                          label="Hue"
                          value={effects.hsl[name].hue}
                          min={-180}
                          max={180}
                          defaultValue={0}
                          onChange={(v) => setEffect(`hsl.${name}.hue`, v)}
                        />
                        <Slider
                          label="Saturation"
                          value={effects.hsl[name].saturation}
                          min={-100}
                          max={100}
                          defaultValue={0}
                          onChange={(v) => setEffect(`hsl.${name}.saturation`, v)}
                        />
                        <Slider
                          label="Luminance"
                          value={effects.hsl[name].luminance}
                          min={-100}
                          max={100}
                          defaultValue={0}
                          onChange={(v) => setEffect(`hsl.${name}.luminance`, v)}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tone Curve Section */}
      <div>
        <button
          onClick={() => toggleSection('curve')}
          className="flex items-center justify-between w-full py-2"
        >
          <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            Tone Curve
          </span>
          <ChevronDown
            size={14}
            className={`text-text-tertiary transition-transform duration-200 ${
              expandedSections.curve ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence>
          {expandedSections.curve && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="bg-white/5 rounded-xl p-2 relative" style={{ width: 200, height: 200 }}>
                <svg width="200" height="200" className="absolute inset-0">
                  {/* Grid lines */}
                  <line x1="10" y1="60" x2="190" y2="60" stroke="rgba(255,255,255,0.05)" />
                  <line x1="10" y1="100" x2="190" y2="100" stroke="rgba(255,255,255,0.05)" />
                  <line x1="10" y1="140" x2="190" y2="140" stroke="rgba(255,255,255,0.05)" />
                  <line x1="70" y1="10" x2="70" y2="190" stroke="rgba(255,255,255,0.05)" />
                  <line x1="110" y1="10" x2="110" y2="190" stroke="rgba(255,255,255,0.05)" />
                  <line x1="150" y1="10" x2="150" y2="190" stroke="rgba(255,255,255,0.05)" />
                  {/* Diagonal reference */}
                  <line x1="10" y1="190" x2="190" y2="10" stroke="rgba(255,255,255,0.1)" strokeDasharray="4" />
                  {/* Curve path */}
                  {curvePath && (
                    <path d={curvePath} fill="none" stroke="url(#curveGrad)" strokeWidth="2" />
                  )}
                  <defs>
                    <linearGradient id="curveGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#FF6B6B" />
                      <stop offset="100%" stopColor="#FECA57" />
                    </linearGradient>
                  </defs>
                  {/* Control points */}
                  {curvePoints.map(([x, y], i) => (
                    <circle
                      key={i}
                      cx={(x / 255) * 180 + 10}
                      cy={180 - (y / 255) * 180 + 10}
                      r={5}
                      fill="#FF6B6B"
                      stroke="white"
                      strokeWidth="1.5"
                      className="cursor-grab"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        const svg = e.currentTarget.closest('svg');
                        if (!svg) return;

                        const handleMove = (me: MouseEvent) => {
                          const rect = svg.getBoundingClientRect();
                          const newX = Math.round(((me.clientX - rect.left - 10) / 180) * 255);
                          const newY = Math.round((1 - (me.clientY - rect.top - 10) / 180) * 255);
                          const clampedX = Math.max(0, Math.min(255, newX));
                          const clampedY = Math.max(0, Math.min(255, newY));

                          const newPoints = [...curvePoints] as [number, number][];
                          newPoints[i] = [
                            i === 0 ? 0 : i === curvePoints.length - 1 ? 255 : clampedX,
                            clampedY,
                          ];
                          setEffect('curve.points', newPoints);
                        };

                        const handleUp = () => {
                          window.removeEventListener('mousemove', handleMove);
                          window.removeEventListener('mouseup', handleUp);
                        };

                        window.addEventListener('mousemove', handleMove);
                        window.addEventListener('mouseup', handleUp);
                      }}
                    />
                  ))}
                </svg>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Split Toning Section */}
      <div>
        <button
          onClick={() => toggleSection('splitTone')}
          className="flex items-center justify-between w-full py-2"
        >
          <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
            Split Toning
          </span>
          <ChevronDown
            size={14}
            className={`text-text-tertiary transition-transform duration-200 ${
              expandedSections.splitTone ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence>
          {expandedSections.splitTone && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden space-y-3"
            >
              {/* Highlights */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-text-secondary font-medium">Highlights</span>
                  <ColorPicker
                    color={effects.splitTone.highlights.color}
                    onChange={(c) => setEffect('splitTone.highlights.color', c)}
                  />
                </div>
                <Slider
                  label="Saturation"
                  value={effects.splitTone.highlights.saturation}
                  min={0}
                  max={100}
                  defaultValue={0}
                  onChange={(v) => setEffect('splitTone.highlights.saturation', v)}
                />
              </div>

              {/* Shadows */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-text-secondary font-medium">Shadows</span>
                  <ColorPicker
                    color={effects.splitTone.shadows.color}
                    onChange={(c) => setEffect('splitTone.shadows.color', c)}
                  />
                </div>
                <Slider
                  label="Saturation"
                  value={effects.splitTone.shadows.saturation}
                  min={0}
                  max={100}
                  defaultValue={0}
                  onChange={(v) => setEffect('splitTone.shadows.saturation', v)}
                />
              </div>

              {/* Balance */}
              <Slider
                label="Balance"
                value={effects.splitTone.balance}
                min={-100}
                max={100}
                defaultValue={0}
                onChange={(v) => setEffect('splitTone.balance', v)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
