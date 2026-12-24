import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { UserProfile, UserSettings } from '../types';
import { authService, getDefaultSettings } from '../services/authService';
import { notificationService } from '../services/notificationService';
import { useTheme } from './ThemeContext';

interface AuthContextValue {
  user: UserProfile | null;
  settings: UserSettings | null;
  loading: boolean;
  splashDone: boolean;
  finishSplash: () => void;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<UserProfile>;
  register: (input: {
    fullName: string;
    email: string;
    password: string;
    organization?: string;
    jobRole?: string;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<UserProfile>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<UserSettings>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setPreference } = useTheme();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [splashDone, setSplashDone] = useState(false);

  const loadUserSettings = useCallback(
    async (profile: UserProfile) => {
      const s = await authService.getSettings(profile.id);
      setSettings(s);
      await setPreference(s.theme);
    },
    [setPreference]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const current = await authService.getCurrentUser();
        if (active && current) {
          setUser(current);
          await loadUserSettings(current);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadUserSettings]);

  const finishSplash = useCallback(() => setSplashDone(true), []);

  const login = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      const profile = await authService.login(email, password, rememberMe);
      setUser(profile);
      await loadUserSettings(profile);
      return profile;
    },
    [loadUserSettings]
  );

  const register = useCallback(
    async (input: {
      fullName: string;
      email: string;
      password: string;
      organization?: string;
      jobRole?: string;
    }) => {
      const profile = await authService.register(input);
      setUser(profile);
      await loadUserSettings(profile);
      return profile;
    },
    [loadUserSettings]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setSettings(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) throw new Error('Not signed in');
      const updated = await authService.updateProfile(user.id, patch);
      setUser(updated);
      return updated;
    },
    [user]
  );

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      if (!user) throw new Error('Not signed in');
      const base = settings || getDefaultSettings(user.id);
      const next: UserSettings = { ...base, ...patch, userId: user.id };
      const saved = await authService.saveSettings(next);
      setSettings(saved);
      if (patch.theme) {
        await setPreference(patch.theme);
      }
      if (
        patch.notificationsEnabled !== undefined ||
        patch.weeklyCheckInReminder !== undefined ||
        patch.dailyMoodReminder !== undefined ||
        patch.breakReminders !== undefined ||
        patch.reminderTime !== undefined ||
        patch.checkinDay !== undefined ||
        patch.breakIntervalMinutes !== undefined
      ) {
        await notificationService.syncSchedules(saved);
      }
      return saved;
    },
    [user, settings, setPreference]
  );

  const deleteAccount = useCallback(async () => {
    if (!user) return;
    await authService.deleteAccount(user.id);
    setUser(null);
    setSettings(null);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        loading,
        splashDone,
        finishSplash,
        login,
        register,
        logout,
        updateProfile,
        updateSettings,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
