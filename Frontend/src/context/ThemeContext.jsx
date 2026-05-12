import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);

const THEME_STORAGE_KEY = 'realuxia_theme_variant';

// Supported themes:
// - "navyGold": Royal Navy + Gold
// - "whiteGold": White + Gold
const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'navyGold';

  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'navyGold' || stored === 'whiteGold') return stored;

  return 'navyGold';
};

export const ThemeProvider = ({ children }) => {
  const [themeVariant, setThemeVariant] = useState(getInitialTheme);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(THEME_STORAGE_KEY, themeVariant);
  }, [themeVariant]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.documentElement.dataset.themeVariant = themeVariant;

    // Maintain compatibility with existing CSS that expects dataset.theme = 'dark'|'light'
    // We'll map variants to those values:
    // - navyGold -> dark
    // - whiteGold -> light
    document.documentElement.dataset.theme = themeVariant === 'whiteGold' ? 'light' : 'dark';
  }, [themeVariant]);
  
  const toggleTheme = useCallback(() => {
    setThemeVariant((t) => (t === 'navyGold' ? 'whiteGold' : 'navyGold'));
  }, []);

  const value = useMemo(
    () => ({
      themeVariant,
      toggleTheme,
      setThemeVariant,
    }),
    [themeVariant, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};

