import React, { createContext, useContext, useEffect, useMemo } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.documentElement.dataset.themeVariant = 'whiteGold';
    document.documentElement.dataset.theme = 'light';
  }, []);

  const value = useMemo(() => ({}), []);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};
