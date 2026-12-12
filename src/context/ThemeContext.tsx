import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type PortfolioTheme = 'dark' | 'light';

interface ToggleCoords {
  clientX?: number;
  clientY?: number;
}

export interface ThemeContextValue {
  theme: PortfolioTheme;
  isDark: boolean;
  setTheme: (next: PortfolioTheme, coords?: ToggleCoords) => void;
  toggleTheme: (e?: ToggleCoords | React.MouseEvent) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyDocumentTheme(next: PortfolioTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isDark = next === 'dark';
  root.classList.toggle('dark', isDark);
  root.dataset.theme = next;
  root.style.colorScheme = next;

  const metaColor = isDark ? '#0b0a09' : '#f7f3eb';
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', metaColor);
  });
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<PortfolioTheme>('dark');
  const initializedRef = useRef(false);
  const transitionTimerRef = useRef<number>(0);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      let initial: PortfolioTheme = 'dark';
      try {
        const saved = localStorage.getItem('portfolio-theme');
        if (saved === 'light' || saved === 'dark') {
          initial = saved;
        } else if (typeof document !== 'undefined' && !document.documentElement.classList.contains('dark')) {
          initial = 'light';
        }
      } catch {}
      applyDocumentTheme(initial);
      if (initial !== 'dark') {
        setThemeState(initial);
        return;
      }
    }
    applyDocumentTheme(theme);
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {}
  }, [theme]);

  useEffect(
    () => () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    },
    [],
  );

  const commitThemeChange = useCallback((next: PortfolioTheme, coords?: ToggleCoords) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      setThemeState(next);
      return;
    }

    const root = document.documentElement;
    const x = typeof coords?.clientX === 'number' && coords.clientX > 0 ? coords.clientX : window.innerWidth / 2;
    const y = typeof coords?.clientY === 'number' && coords.clientY > 0 ? coords.clientY : window.innerHeight / 2;
    const maxRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    root.style.setProperty('--theme-tx', `${Math.round(x)}px`);
    root.style.setProperty('--theme-ty', `${Math.round(y)}px`);
    root.style.setProperty('--theme-tr', `${Math.ceil(maxRadius)}px`);

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (typeof docWithVT.startViewTransition === 'function') {
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch {}
      const vt = docWithVT.startViewTransition(() => {
        applyDocumentTheme(next);
        setThemeState(next);
      });
      void vt.finished.catch(() => {});
      return;
    }

    root.classList.add('theme-switching');
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    applyDocumentTheme(next);
    setThemeState(next);
    transitionTimerRef.current = window.setTimeout(() => {
      root.classList.remove('theme-switching');
      transitionTimerRef.current = 0;
    }, 340);
  }, []);

  const setTheme = useCallback(
    (next: PortfolioTheme, coords?: ToggleCoords) => {
      if (next === theme) return;
      commitThemeChange(next, coords);
    },
    [theme, commitThemeChange],
  );

  const toggleTheme = useCallback(
    (e?: ToggleCoords | React.MouseEvent) => {
      const next: PortfolioTheme = theme === 'dark' ? 'light' : 'dark';
      let coords: ToggleCoords | undefined;
      if (e && 'clientX' in e) {
        if (typeof e.clientX === 'number' && typeof e.clientY === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
          coords = { clientX: e.clientX, clientY: e.clientY };
        } else if ('currentTarget' in e && e.currentTarget instanceof Element) {
          const rect = e.currentTarget.getBoundingClientRect();
          coords = { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 };
        }
      }
      commitThemeChange(next, coords);
    },
    [theme, commitThemeChange],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
