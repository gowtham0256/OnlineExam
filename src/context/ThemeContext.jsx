import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadSettings, saveSettings } from '../services/storageService.js';
import { STORAGE_KEYS } from '../utils/constants.js';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [settings, setSettings] = useState(() => loadSettings());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute(
      'data-reduced-motion',
      settings.reducedMotion ? 'true' : 'false'
    );
  }, [settings.theme, settings.reducedMotion]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.SETTINGS) {
        setSettings(loadSettings());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const updateSettings = useCallback((partial) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const next = { ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' };
      saveSettings(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme: settings.theme,
      settings,
      updateSettings,
      toggleTheme,
    }),
    [settings, updateSettings, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
