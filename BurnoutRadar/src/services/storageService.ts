import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const STORAGE_KEYS = {
  users: '@br_users_v1',
  session: '@br_session_v1',
  rememberEmail: '@br_remember_email_v1',
  assessments: (userId: string) => `@br_assessments_${userId}_v1`,
  draft: (userId: string) => `@br_draft_${userId}_v1`,
  recommendations: (userId: string) => `@br_recs_${userId}_v1`,
  moods: (userId: string) => `@br_moods_${userId}_v1`,
  journal: (userId: string) => `@br_journal_${userId}_v1`,
  goals: (userId: string) => `@br_goals_${userId}_v1`,
  settings: (userId: string) => `@br_settings_${userId}_v1`,
  themeFallback: '@br_theme_pref_v1',
};

export async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function removeKey(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}

/**
 * Stores sensitive session tokens using SecureStore on iOS/Android
 * and AsyncStorage on web (SecureStore is not supported on web).
 */
export async function setSecureItem(key: string, value: string): Promise<void> {
  const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, '_');
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(safeKey, value);
    return;
  }
  try {
    await SecureStore.setItemAsync(safeKey, value);
  } catch {
    await AsyncStorage.setItem(safeKey, value);
  }
}

export async function getSecureItem(key: string): Promise<string | null> {
  const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, '_');
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(safeKey);
  }
  try {
    return await SecureStore.getItemAsync(safeKey);
  } catch {
    return AsyncStorage.getItem(safeKey);
  }
}

export async function deleteSecureItem(key: string): Promise<void> {
  const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, '_');
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(safeKey);
    return;
  }
  try {
    await SecureStore.deleteItemAsync(safeKey);
  } catch {
    await AsyncStorage.removeItem(safeKey);
  }
}

export async function purgeUserLocalData(userId: string): Promise<void> {
  const keys = [
    STORAGE_KEYS.assessments(userId),
    STORAGE_KEYS.draft(userId),
    STORAGE_KEYS.recommendations(userId),
    STORAGE_KEYS.moods(userId),
    STORAGE_KEYS.journal(userId),
    STORAGE_KEYS.goals(userId),
    STORAGE_KEYS.settings(userId),
  ];
  await AsyncStorage.multiRemove(keys);
}
