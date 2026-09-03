import { useState, useRef, useEffect } from 'react';
import { Palette, Check } from 'lucide-react';
import { useTheme, type ThemeMeta } from '@/context/ThemeContext';

export default function ThemeSwitcher() {
  const { theme, setTheme, themes } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  // Defensive fallback: if `theme` were ever a value not present in the
  // current THEMES list (e.g. mid-render during a theme-list change), fall
  // back to the first theme rather than crashing on a null dereference.
  const active = themes.find((t) => t.id === theme) ?? themes[0];

  return (
    <div ref={ref} className="relative" id="theme-switcher">
      <button
        id="theme-toggle-btn"
        onClick={() => setOpen((o) => !o)}
        title="Switch theme"
        className="flex items-center gap-2 px-2.5 py-1.5 rounded border transition-colors text-sm select-none"
        style={{
          background: 'var(--nx-control-bg)',
          borderColor: 'var(--nx-border)',
          color: 'var(--nx-text)',
        }}
      >
        <span
          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
          style={{ background: active.swatch }}
        />
        <Palette size={12} />
        <span className="hidden sm:inline">Theme</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-64 rounded overflow-hidden z-[999] animate-slide-in-right"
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
            Select theme
          </div>

          {themes.map((t: ThemeMeta) => {
            const isActive = t.id === theme;
            return (
              <button
                key={t.id}
                id={'theme-opt-' + t.id}
                onClick={() => { setTheme(t.id); setOpen(false); }}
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
                  <span className="block text-sm font-semibold" style={{ color: isActive ? t.swatch : "var(--nx-text)" }}>
                    {t.label}
                  </span>
                  <span className="block text-[12px] mt-0.5" style={{ color: "var(--nx-muted)" }}>
                    {t.description}
                  </span>
                </span>
                {isActive && <Check size={13} style={{ color: t.swatch, flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
