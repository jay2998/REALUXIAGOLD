import React, { createContext, useContext, useMemo } from 'react';

const ThemeContext = createContext(null);

const buildColors = () => {
  const GOLD = '#d4af37';
  return {
    theme: 'light',
    colors: {
      bg: '#ffffff',
      text: '#0f172a',
      muted: '#64748b',
      navBg: '#ffffff',
      border: '#e2e8f0',
      card: '#ffffff',
      cardBorder: '#e2e8f0',
      overlay: 'rgba(0,0,0,0.04)',
      primary: GOLD,
      gold: GOLD,
      danger: '#ef4444',
      success: '#22c55e',
    },
  };
};

export const ThemeProvider = ({ children }) => {
  const value = useMemo(() => buildColors(), []);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
