import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  AdjustmentValues,
  ActiveTab,
  CropState,
  TransformState,
  EffectsState,
  TextLayer,
  ImageState,
  UIState,
  HistoryState,
  EditorSnapshot,
  PersistedSession,
} from '@/lib/types';
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_HSL,
  DEFAULT_CURVE_POINTS,
  DEFAULT_SPLIT_TONE,
  ZOOM_MIN,
  ZOOM_MAX,
  HISTORY_MAX,
  HISTORY_DEBOUNCE_MS,
} from '@/lib/constants';
import { generateId, clamp } from '@/lib/utils';

interface EditorState {
  // State
  image: ImageState;
  adjustments: AdjustmentValues;
  filter: { name: string; intensity: number };
  crop: CropState;
  transform: TransformState;
  effects: EffectsState;
  textLayers: TextLayer[];
  ui: UIState;
  history: HistoryState;

  // Actions
  loadImage: (file: File) => void;
  setAdjustment: (key: keyof AdjustmentValues, value: number) => void;
  setFilter: (name: string) => void;
  setFilterIntensity: (value: number) => void;
  setCrop: (crop: Partial<CropState>) => void;
  applyCrop: () => void;
  setTransform: (transform: Partial<TransformState>) => void;
  setEffect: (path: string, value: unknown) => void;
  addTextLayer: () => void;
  updateTextLayer: (id: string, updates: Partial<TextLayer>) => void;
  removeTextLayer: (id: string) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  setComparing: (comparing: boolean) => void;
  setCompareSplit: (split: number) => void;
  toggleExportModal: () => void;
  toggleShortcuts: () => void;
  undo: () => void;
  redo: () => void;
  clearImage: () => void;
  restoreSession: (session: PersistedSession) => void;
  resetAll: () => void;
  resetAdjustments: () => void;
}

const initialImage: ImageState = {
  original: null,
  src: null,
  width: 0,
  height: 0,
  filename: '',
};

const initialFilter = { name: 'Original', intensity: 100 };

const initialCrop: CropState = {
  active: false,
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  aspectRatio: null,
  applied: false,
};

const initialTransform: TransformState = {
  rotation: 0,
  flipH: false,
  flipV: false,
};

const initialUI: UIState = {
  activeTab: 'adjust',
  zoom: 1,
  panX: 0,
  panY: 0,
  isComparing: false,
  compareSplit: 50,
  showExportModal: false,
  showShortcuts: false,
};

function createFreshEffects(): EffectsState {
  return {
    hsl: Object.fromEntries(
      Object.entries(DEFAULT_HSL).map(([k, v]) => [k, { ...v }])
    ) as EffectsState['hsl'],
    curve: { points: DEFAULT_CURVE_POINTS.map(p => [...p] as [number, number]) },
    splitTone: {
      highlights: { ...DEFAULT_SPLIT_TONE.highlights },
      shadows: { ...DEFAULT_SPLIT_TONE.shadows },
      balance: DEFAULT_SPLIT_TONE.balance,
    },
  };
}

function createSnapshot(state: EditorState): EditorSnapshot {
  return {
    adjustments: { ...state.adjustments },
    filter: { ...state.filter },
    crop: { ...state.crop },
    transform: { ...state.transform },
    effects: {
      hsl: Object.fromEntries(
        Object.entries(state.effects.hsl).map(([k, v]) => [k, { ...v }])
      ) as EffectsState['hsl'],
      curve: { points: state.effects.curve.points.map(p => [...p] as [number, number]) },
      splitTone: {
        highlights: { ...state.effects.splitTone.highlights },
        shadows: { ...state.effects.splitTone.shadows },
        balance: state.effects.splitTone.balance,
      },
    },
    textLayers: state.textLayers.map(l => ({ ...l })),
  };
}

function restoreSnapshot(snapshot: EditorSnapshot): Partial<EditorState> {
  return {
    adjustments: { ...snapshot.adjustments },
    filter: { ...snapshot.filter },
    crop: { ...snapshot.crop },
    transform: { ...snapshot.transform },
    effects: {
      hsl: Object.fromEntries(
        Object.entries(snapshot.effects.hsl).map(([k, v]) => [k, { ...v }])
      ) as EffectsState['hsl'],
      curve: { points: snapshot.effects.curve.points.map(p => [...p] as [number, number]) },
      splitTone: {
        highlights: { ...snapshot.effects.splitTone.highlights },
        shadows: { ...snapshot.effects.splitTone.shadows },
        balance: snapshot.effects.splitTone.balance,
      },
    },
    textLayers: snapshot.textLayers.map(l => ({ ...l })),
  };
}

// Set a value at a dot-delimited path on a nested object
function setNestedValue(obj: Record<string, unknown>, path: string, value: unknown): Record<string, unknown> {
  const keys = path.split('.');
  const result = { ...obj };
  let current: Record<string, unknown> = result;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    const next = current[key];
    if (next && typeof next === 'object' && !Array.isArray(next)) {
      current[key] = { ...(next as Record<string, unknown>) };
    } else {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }

  current[keys[keys.length - 1]] = value;
  return result;
}

// Debounce timer for history pushes during rapid slider changes
let historyDebounceTimer: ReturnType<typeof setTimeout> | null = null;

export const useEditorStore = create<EditorState>()(
  subscribeWithSelector((set, get) => {
    function pushToHistory() {
      const state = get();
      const snapshot = createSnapshot(state);
      const past = [...state.history.past, snapshot];
      if (past.length > HISTORY_MAX) {
        past.shift();
      }
      set({ history: { past, future: [] } });
    }

    return {
      // Initial state
      image: { ...initialImage },
      adjustments: { ...DEFAULT_ADJUSTMENTS },
      filter: { ...initialFilter },
      crop: { ...initialCrop },
      transform: { ...initialTransform },
      effects: createFreshEffects(),
      textLayers: [],
      ui: { ...initialUI },
      history: { past: [], future: [] },

      // Actions
      loadImage: (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const dataUrl = e.target?.result as string;
          const img = new Image();
          img.onload = () => {
            set({
              image: {
                original: img,
                src: dataUrl,
                width: img.naturalWidth,
                height: img.naturalHeight,
                filename: file.name,
              },
              adjustments: { ...DEFAULT_ADJUSTMENTS },
              filter: { ...initialFilter },
              crop: { ...initialCrop },
              transform: { ...initialTransform },
              effects: createFreshEffects(),
              textLayers: [],
              history: { past: [], future: [] },
            });
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
      },

      setAdjustment: (key, value) => {
        // Snapshot the current state BEFORE applying the change, but only on the
        // first call of a rapid sequence (when no debounce timer is running).
        if (!historyDebounceTimer) {
          // First change in a rapid sequence: capture pre-change snapshot
          const state = get();
          const snapshot = createSnapshot(state);
          // Store it so the debounced flush can push it
          const past = [...state.history.past, snapshot];
          if (past.length > HISTORY_MAX) {
            past.shift();
          }
          set((s) => ({
            adjustments: { ...s.adjustments, [key]: value },
            history: { past, future: [] },
          }));
          // Start the debounce timer. If no more changes come within the window,
          // the snapshot is already saved. If more changes come, we just update
          // the value without pushing another snapshot.
          historyDebounceTimer = setTimeout(() => {
            historyDebounceTimer = null;
          }, HISTORY_DEBOUNCE_MS);
        } else {
          // Rapid follow-up: just update the value, don't push to history again.
          // Reset the debounce timer.
          clearTimeout(historyDebounceTimer);
          set((s) => ({
            adjustments: { ...s.adjustments, [key]: value },
          }));
          historyDebounceTimer = setTimeout(() => {
            historyDebounceTimer = null;
          }, HISTORY_DEBOUNCE_MS);
        }
      },

      setFilter: (name) => {
        pushToHistory();
        set({ filter: { name, intensity: get().filter.intensity } });
      },

      setFilterIntensity: (value) => {
        set((s) => ({ filter: { ...s.filter, intensity: value } }));
      },

      setCrop: (crop) => {
        set((s) => ({ crop: { ...s.crop, ...crop } }));
      },

      applyCrop: () => {
        pushToHistory();
        set((s) => ({ crop: { ...s.crop, applied: true, active: false } }));
      },

      setTransform: (transform) => {
        pushToHistory();
        set((s) => ({ transform: { ...s.transform, ...transform } }));
      },

      setEffect: (path, value) => {
        pushToHistory();
        set((s) => ({
          effects: setNestedValue(
            s.effects as unknown as Record<string, unknown>,
            path,
            value
          ) as unknown as EffectsState,
        }));
      },

      addTextLayer: () => {
        const state = get();
        const newLayer: TextLayer = {
          id: generateId(),
          text: 'New Text',
          font: 'Inter',
          size: 32,
          color: '#FFFFFF',
          bold: false,
          italic: false,
          align: 'center',
          opacity: 100,
          x: state.image.width / 2,
          y: state.image.height / 2,
          rotation: 0,
        };
        pushToHistory();
        set((s) => ({ textLayers: [...s.textLayers, newLayer] }));
      },

      updateTextLayer: (id, updates) => {
        set((s) => ({
          textLayers: s.textLayers.map((l) =>
            l.id === id ? { ...l, ...updates } : l
          ),
        }));
      },

      removeTextLayer: (id) => {
        pushToHistory();
        set((s) => ({
          textLayers: s.textLayers.filter((l) => l.id !== id),
        }));
      },

      setActiveTab: (tab) => {
        set((s) => ({ ui: { ...s.ui, activeTab: tab } }));
      },

      setZoom: (zoom) => {
        set((s) => ({ ui: { ...s.ui, zoom: clamp(zoom, ZOOM_MIN, ZOOM_MAX) } }));
      },

      setPan: (x, y) => {
        set((s) => ({ ui: { ...s.ui, panX: x, panY: y } }));
      },

      setComparing: (comparing) => {
        set((s) => ({ ui: { ...s.ui, isComparing: comparing } }));
      },

      setCompareSplit: (split) => {
        set((s) => ({ ui: { ...s.ui, compareSplit: clamp(split, 0, 100) } }));
      },

      toggleExportModal: () => {
        set((s) => ({ ui: { ...s.ui, showExportModal: !s.ui.showExportModal } }));
      },

      toggleShortcuts: () => {
        set((s) => ({ ui: { ...s.ui, showShortcuts: !s.ui.showShortcuts } }));
      },

      undo: () => {
        const { history } = get();
        if (history.past.length === 0) return;

        const currentSnapshot = createSnapshot(get());
        const previous = history.past[history.past.length - 1];
        const newPast = history.past.slice(0, -1);

        set({
          ...restoreSnapshot(previous),
          history: {
            past: newPast,
            future: [currentSnapshot, ...history.future],
          },
        });
      },

      redo: () => {
        const { history } = get();
        if (history.future.length === 0) return;

        const currentSnapshot = createSnapshot(get());
        const next = history.future[0];
        const newFuture = history.future.slice(1);

        set({
          ...restoreSnapshot(next),
          history: {
            past: [...history.past, currentSnapshot],
            future: newFuture,
          },
        });
      },

      clearImage: () => {
        set({
          image: { ...initialImage },
          adjustments: { ...DEFAULT_ADJUSTMENTS },
          filter: { ...initialFilter },
          crop: { ...initialCrop },
          transform: { ...initialTransform },
          effects: createFreshEffects(),
          textLayers: [],
          ui: { ...initialUI },
          history: { past: [], future: [] },
        });
      },

      restoreSession: (session) => {
        if (!session?.image?.src) return;

        const img = new Image();
        img.onload = () => {
          set({
            image: {
              original: img,
              src: session.image.src,
              width: session.image.width || img.naturalWidth,
              height: session.image.height || img.naturalHeight,
              filename: session.image.filename || 'restored-image',
            },
            adjustments: { ...session.adjustments },
            filter: { ...session.filter },
            crop: { ...session.crop },
            transform: { ...session.transform },
            effects: {
              hsl: Object.fromEntries(
                Object.entries(session.effects.hsl).map(([k, v]) => [k, { ...v }])
              ) as EffectsState['hsl'],
              curve: { points: session.effects.curve.points.map(p => [...p] as [number, number]) },
              splitTone: {
                highlights: { ...session.effects.splitTone.highlights },
                shadows: { ...session.effects.splitTone.shadows },
                balance: session.effects.splitTone.balance,
              },
            },
            textLayers: session.textLayers.map((layer) => ({ ...layer })),
            ui: { ...initialUI },
            history: { past: [], future: [] },
          });
        };
        img.src = session.image.src;
      },

      resetAll: () => {
        pushToHistory();
        set({
          adjustments: { ...DEFAULT_ADJUSTMENTS },
          filter: { ...initialFilter },
          crop: { ...initialCrop },
          transform: { ...initialTransform },
          effects: createFreshEffects(),
          textLayers: [],
        });
      },

      resetAdjustments: () => {
        pushToHistory();
        set({ adjustments: { ...DEFAULT_ADJUSTMENTS } });
      },
    };
  })
);
