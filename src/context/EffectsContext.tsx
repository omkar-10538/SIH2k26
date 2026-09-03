import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

// ─── Visual effects ───────────────────────────────────────────────────
// Two opt-in surface effects, kept deliberately separate from the theme:
// a theme changes what the app IS, an effect changes how much polish it
// wears. Both are off-by-default-safe and persisted per browser.
//
// The CSS half lives in index.css and keys off `data-fx-*` attributes on
// <html>, so toggling costs one attribute write rather than re-rendering
// any component.

export type EffectId = 'spotlight' | 'grain';

export interface EffectMeta {
  id: EffectId;
  label: string;
  description: string;
}

export const EFFECTS: EffectMeta[] = [
  { id: 'spotlight', label: 'Spotlight', description: 'A soft highlight follows your cursor across cards' },
  { id: 'grain',     label: 'Grain',     description: 'Fine texture on panels, so surfaces read as material' },
];

export type EffectsState = Record<EffectId, boolean>;

const DEFAULTS: EffectsState = { spotlight: true, grain: true };
const STORAGE_KEY = 'nx-effects';

interface EffectsContextValue {
  effects: EffectsState;
  toggleEffect: (id: EffectId) => void;
  setEffect: (id: EffectId, on: boolean) => void;
  allEffects: EffectMeta[];
}

const EffectsContext = createContext<EffectsContextValue | null>(null);

export function useEffects() {
  const ctx = useContext(EffectsContext);
  if (!ctx) throw new Error('useEffects must be used within EffectsProvider');
  return ctx;
}

function load(): EffectsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<EffectsState>;
    // Merge onto defaults rather than trusting the stored object wholesale:
    // a value written by an older build (or a hand-edited one) must never
    // leave an effect key undefined.
    return {
      spotlight: typeof parsed.spotlight === 'boolean' ? parsed.spotlight : DEFAULTS.spotlight,
      grain: typeof parsed.grain === 'boolean' ? parsed.grain : DEFAULTS.grain,
    };
  } catch {
    return DEFAULTS;
  }
}

export function EffectsProvider({ children }: { children: ReactNode }) {
  const [effects, setEffects] = useState<EffectsState>(load);
  const frame = useRef<number | null>(null);
  const lastCard = useRef<HTMLElement | null>(null);

  // Reflect state onto <html> so the CSS can pick it up.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-fx-spotlight', effects.spotlight ? 'on' : 'off');
    root.setAttribute('data-fx-grain', effects.grain ? 'on' : 'off');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(effects));
    } catch {
      /* storage unavailable — the effect still works for this session */
    }
  }, [effects]);

  // Spotlight tracking.
  //
  // One delegated listener on the document, not a handler per card: there
  // are 12+ cards on some pages and attaching a React onMouseMove to each
  // would re-render on every pixel of cursor movement. This writes two CSS
  // custom properties straight to the hovered node instead, coalesced into
  // one animation frame, so React never re-renders while the cursor moves.
  useEffect(() => {
    if (!effects.spotlight) {
      // Clear anything the last active card was left holding.
      lastCard.current?.style.removeProperty('--fx-x');
      lastCard.current?.style.removeProperty('--fx-y');
      lastCard.current = null;
      return;
    }

    const onMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>('.glass-card') ?? null;

      if (card !== lastCard.current) {
        lastCard.current?.style.removeProperty('--fx-x');
        lastCard.current?.style.removeProperty('--fx-y');
        lastCard.current = card;
      }
      if (!card) return;

      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--fx-x', `${e.clientX - r.left}px`);
        card.style.setProperty('--fx-y', `${e.clientY - r.top}px`);
      });
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      lastCard.current?.style.removeProperty('--fx-x');
      lastCard.current?.style.removeProperty('--fx-y');
      lastCard.current = null;
    };
  }, [effects.spotlight]);

  const setEffect = (id: EffectId, on: boolean) =>
    setEffects((cur) => ({ ...cur, [id]: on }));

  const toggleEffect = (id: EffectId) =>
    setEffects((cur) => ({ ...cur, [id]: !cur[id] }));

  return (
    <EffectsContext.Provider value={{ effects, toggleEffect, setEffect, allEffects: EFFECTS }}>
      {children}
    </EffectsContext.Provider>
  );
}
