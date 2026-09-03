import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export type ThemeId = 'graphite' | 'brass' | 'paper';

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  description: string;
  swatch: string;
}

export const THEMES: ThemeMeta[] = [
  { id: 'graphite', label: 'Graphite', description: 'Neutral dark — keeps colour for the data', swatch: '#7691a8' },
  { id: 'brass',    label: 'Brass',    description: 'Dark case file, brass detailing',          swatch: '#c9922e' },
  { id: 'paper',    label: 'Paper',    description: 'Light — print and projector safe',         swatch: '#1d3557' },
];

const DEFAULT_THEME: ThemeId = 'graphite';

function isValidTheme(value: string | null): value is ThemeId {
  return !!value && THEMES.some((t) => t.id === value);
}

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  themes: ThemeMeta[];
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    // A value saved by an older build (e.g. the retired 'neon-green' theme,
    // or any other unrecognized/corrupted string) must never be trusted
    // as-is — falling through to an unknown [data-theme="..."] leaves the
    // whole app with no CSS variables defined and produces a blank screen.
    // Always validate against the current theme list before using it.
    const stored = localStorage.getItem('nx-theme');
    return isValidTheme(stored) ? stored : DEFAULT_THEME;
  });

  const setTheme = (t: ThemeId) => {
    setThemeState(t);
    localStorage.setItem('nx-theme', t);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}
