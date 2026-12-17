import { useCallback, useEffect, useState } from "react";

export const THEMES = ["platinum-light", "sapphire-light", "charcoal-dark"] as const;
export type ThemeId = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = "lumios.theme";
export const DEFAULT_THEME: ThemeId = "charcoal-dark";

const isTheme = (v: unknown): v is ThemeId => THEMES.includes(v as ThemeId);

export const getStoredTheme = (): ThemeId => {
  const v = localStorage.getItem(THEME_STORAGE_KEY);
  return isTheme(v) ? v : DEFAULT_THEME;
};

export const applyTheme = (theme: ThemeId) => {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme.endsWith("dark") ? "dark" : "light";
};

const listeners = new Set<(t: ThemeId) => void>();

export const setTheme = (theme: ThemeId) => {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  applyTheme(theme);
  listeners.forEach((l) => l(theme));
};

/** Shared theme state: every subscriber re-renders when the theme changes. */
export const useTheme = () => {
  const [theme, setState] = useState<ThemeId>(getStoredTheme);
  useEffect(() => {
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);
  const change = useCallback((t: string) => {
    if (isTheme(t)) setTheme(t);
  }, []);
  return { theme, setTheme: change, themes: THEMES };
};
