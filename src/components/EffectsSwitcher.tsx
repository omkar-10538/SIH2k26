import { useState, useRef, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { useEffects, type EffectMeta } from '@/context/EffectsContext';

// Sits next to ThemeSwitcher in the top bar and deliberately mirrors its
// shape and behaviour — same trigger size, same dropdown, same outside-click
// dismissal — so the two read as one pair of controls rather than two
// unrelated menus.
export default function EffectsSwitcher() {
  const { effects, toggleEffect, allEffects } = useEffects();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const activeCount = allEffects.filter((e) => effects[e.id]).length;

  return (
    <div ref={ref} className="relative" id="effects-switcher">
      <button
        id="effects-toggle-btn"
        onClick={() => setOpen((o) => !o)}
        title="Visual effects"
        aria-expanded={open}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded border transition-colors text-sm select-none"
        style={{
          background: 'var(--nx-control-bg)',
          borderColor: 'var(--nx-border)',
          color: 'var(--nx-text)',
        }}
      >
        <Sparkles size={12} style={{ color: activeCount > 0 ? 'var(--nx-accent)' : 'var(--nx-dim)' }} />
        <span className="hidden sm:inline">Effects</span>
        <span className="text-[12px]" style={{ color: 'var(--nx-dim)' }}>
          {activeCount}/{allEffects.length}
        </span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-72 rounded overflow-hidden z-[999]"
          style={{
            background: 'var(--nx-panel-bg-solid)',
            border: '1px solid var(--nx-border)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          <div
            className="px-3 py-2 border-b text-[12px]"
            style={{ borderColor: 'var(--nx-border)', color: 'var(--nx-muted)' }}
          >
            Visual effects
          </div>

          {allEffects.map((fx: EffectMeta) => {
            const isOn = effects[fx.id];
            return (
              <button
                key={fx.id}
                id={'fx-opt-' + fx.id}
                onClick={() => toggleEffect(fx.id)}
                role="switch"
                aria-checked={isOn}
                className="w-full flex items-center gap-3 px-3 py-2.5 transition-colors text-left"
                style={{ background: 'transparent' }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'var(--nx-accent-12)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
              >
                <span className="flex-1 min-w-0">
                  <span
                    className="block text-sm font-semibold"
                    style={{ color: isOn ? 'var(--nx-accent)' : 'var(--nx-text)' }}
                  >
                    {fx.label}
                  </span>
                  <span className="block text-[12px] mt-0.5" style={{ color: 'var(--nx-muted)' }}>
                    {fx.description}
                  </span>
                </span>

                {/* Switch */}
                <span
                  className="shrink-0 w-9 h-5 rounded-full relative transition-colors"
                  style={{
                    background: isOn ? 'var(--nx-accent)' : 'var(--nx-border)',
                  }}
                >
                  <span
                    className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
                    style={{
                      left: isOn ? '1.125rem' : '0.125rem',
                      background: isOn ? 'var(--nx-bg)' : 'var(--nx-muted)',
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
