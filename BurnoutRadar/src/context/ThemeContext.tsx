import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { AppTheme, darkTheme, lightTheme } from '../theme/theme';
import { ThemePreference } from '../types';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storageService';

interface ThemeContextValue {
  theme: AppTheme;
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: lightTheme,
  preference: 'system',
  setPreference: async () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPrefState] = useState<ThemePreference>('system');

  useEffect(() => {
    readJson<ThemePreference>(STORAGE_KEYS.themeFallback, 'system').then((saved) => {
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setPrefState(saved);
      }
    });
  }, []);

  const setPreference = async (pref: ThemePreference) => {
    setPrefState(pref);
    await writeJson(STORAGE_KEYS.themeFallback, pref);
  };

  const theme = useMemo(() => {
    const resolvedDark =
      preference === 'dark' || (preference === 'system' && systemScheme === 'dark');
    return resolvedDark ? darkTheme : lightTheme;
  }, [preference, systemScheme]);

  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
