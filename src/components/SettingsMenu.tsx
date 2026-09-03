import { useState, useRef, useEffect } from 'react';
import { Settings as SettingsIcon, Check, Palette, Sparkles } from 'lucide-react';
import { useTheme, type ThemeMeta } from '@/context/ThemeContext';
import { useEffects, type EffectMeta } from '@/context/EffectsContext';

// Single top-bar control that holds both appearance settings — theme
// selection and visual effects — which previously sat as two separate
// buttons. Sits immediately left of ProfileMenu and mirrors its trigger
// shape and outside-click dismissal so the pair reads as one cluster.
export default function SettingsMenu() {
  const { theme, setTheme, themes } = useTheme();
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

  const activeEffects = allEffects.filter((e) => effects[e.id]).length;

  return (
    <div ref={ref} className="relative" id="settings-menu">
      <button
        id="settings-toggle-btn"
        onClick={() => setOpen((o) => !o)}
        title="Settings — theme and effects"
        aria-expanded={open}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded border transition-colors text-sm select-none"
        style={{
          background: 'var(--nx-control-bg)',
          borderColor: 'var(--nx-border)',
          color: 'var(--nx-text)',
        }}
      >
        <SettingsIcon size={12} />
        <span className="hidden sm:inline">Settings</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-72 rounded overflow-hidden z-[999] animate-slide-in-right"
          style={{
            background: 'var(--nx-panel-bg-solid)',
            border: '1px solid var(--nx-border)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            maxHeight: 'calc(100vh - 5rem)',
            overflowY: 'auto',
          }}
        >
          {/* ── Theme ─────────────────────────────────────────────── */}
          <div
            className="px-3 py-2 border-b text-[12px] flex items-center gap-2"
            style={{ borderColor: 'var(--nx-border)', color: 'var(--nx-muted)' }}
          >
            <Palette size={12} style={{ color: 'var(--nx-dim)' }} />
            <span>Theme</span>
          </div>

          {themes.map((t: ThemeMeta) => {
            const isActive = t.id === theme;
            return (
              <button
                key={t.id}
                id={'theme-opt-' + t.id}
                onClick={() => setTheme(t.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 transition-colors text-left"
                style={{ background: isActive ? 'var(--nx-accent-12)' : 'transparent' }}
                onMouseEnter={(e) => {
                  if (!isActive) (e.currentTarget as HTMLElement).style.background = 'var(--nx-accent-12)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
              >
                <span
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{
                    background: t.swatch,
                    outline: isActive ? '2px solid ' + t.swatch : '2px solid transparent',
                    outlineOffset: '2px',
                  }}
                />
                <span className="flex-1 min-w-0">
                  <span
                    className="block text-sm font-semibold"
                    style={{ color: isActive ? t.swatch : 'var(--nx-text)' }}
                  >
                    {t.label}
                  </span>
                  <span className="block text-[12px] mt-0.5" style={{ color: 'var(--nx-muted)' }}>
                    {t.description}
                  </span>
                </span>
                {isActive && <Check size={13} style={{ color: t.swatch, flexShrink: 0 }} />}
              </button>
            );
          })}

          {/* ── Visual effects ────────────────────────────────────── */}
          <div
            className="px-3 py-2 border-t border-b text-[12px] flex items-center gap-2"
            style={{ borderColor: 'var(--nx-border)', color: 'var(--nx-muted)' }}
          >
            <Sparkles
              size={12}
              style={{ color: activeEffects > 0 ? 'var(--nx-accent)' : 'var(--nx-dim)' }}
            />
            <span>Visual effects</span>
            <span className="ml-auto" style={{ color: 'var(--nx-dim)' }}>
              {activeEffects}/{allEffects.length}
            </span>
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
                  style={{ background: isOn ? 'var(--nx-accent)' : 'var(--nx-border)' }}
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
