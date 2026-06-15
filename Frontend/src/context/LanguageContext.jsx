import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { getStoredLang, setStoredLang } from '../lib/i18n';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    setLang(getStoredLang());
  }, []);

  const toggleLang = useCallback(() => {
    setLang(prev => {
      const next = prev === 'en' ? 'ur' : 'en';
      setStoredLang(next);
      document.documentElement.lang = next === 'ur' ? 'ur' : 'en';
      return next;
    });
  }, []);

  const value = useMemo(() => ({ lang, toggleLang }), [lang, toggleLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
};
