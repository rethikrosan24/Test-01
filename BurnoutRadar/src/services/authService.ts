import * as Crypto from 'expo-crypto';
import { supabase, isSupabaseConfigured } from '../config/supabase';
import { UserProfile, UserSettings } from '../types';
import { generateId } from '../utils/idUtils';
import {
  STORAGE_KEYS,
  readJson,
  writeJson,
  setSecureItem,
  getSecureItem,
  deleteSecureItem,
  purgeUserLocalData,
} from './storageService';

interface StoredLocalUser extends UserProfile {
  passwordHash: string;
  salt: string;
}

interface StoredSession {
  userId: string;
  email: string;
  rememberMe: boolean;
  createdAt: string;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}:burnoutradar-v1`
  );
}

function stripSensitive(user: StoredLocalUser): UserProfile {
  const { passwordHash: _ph, salt: _s, ...profile } = user;
  return profile;
}

function mapSupabaseProfile(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    fullName: String(row.full_name ?? ''),
    email: String(row.email ?? ''),
    jobRole: row.job_role ? String(row.job_role) : undefined,
    organization: row.organization ? String(row.organization) : undefined,
    industry: row.industry ? String(row.industry) : undefined,
    workArrangement: row.work_arrangement as UserProfile['workArrangement'],
    typicalWorkingHours: row.typical_working_hours ? String(row.typical_working_hours) : undefined,
    preferredCheckInDay: row.preferred_checkin_day ? String(row.preferred_checkin_day) : 'Sunday',
    notificationsEnabled: Boolean(row.notifications_enabled ?? true),
    profileCompleted: Boolean(row.profile_completed ?? false),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function getDefaultSettings(userId: string): UserSettings {
  return {
    userId,
    theme: 'system',
    notificationsEnabled: true,
    weeklyCheckInReminder: true,
    dailyMoodReminder: false,
    breakReminders: false,
    breakIntervalMinutes: 60,
    progressNotification: true,
    monthlyReportNotification: true,
    reminderTime: '18:00',
    checkinDay: 'Sunday',
    shareConsentConfirmed: false,
    updatedAt: new Date().toISOString(),
  };
}

export const authService = {
  async getCurrentUser(): Promise<UserProfile | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data } = await supabase.auth.getUser();
        if (!data.user) return null;
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', data.user.id)
          .single();
        if (profile) return mapSupabaseProfile(profile);
        return {
          id: data.user.id,
          fullName: String(data.user.user_metadata?.full_name ?? 'Member'),
          email: data.user.email ?? '',
          profileCompleted: false,
          createdAt: data.user.created_at,
        };
      } catch {
        return null;
      }
    }

    const rawSession = await getSecureItem(STORAGE_KEYS.session);
    if (!rawSession) return null;
    try {
      const session = JSON.parse(rawSession) as StoredSession;
      const users = await readJson<StoredLocalUser[]>(STORAGE_KEYS.users, []);
      const found = users.find((u) => u.id === session.userId);
      return found ? stripSensitive(found) : null;
    } catch {
      return null;
    }
  },

  async register(input: {
    fullName: string;
    email: string;
    password: string;
    organization?: string;
    jobRole?: string;
  }): Promise<UserProfile> {
    const email = input.email.trim().toLowerCase();
    const fullName = input.fullName.trim();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: input.password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Could not create account. Please try again.');

      const profileRow = {
        id: data.user.id,
        full_name: fullName,
        email,
        organization: input.organization?.trim() || null,
        job_role: input.jobRole?.trim() || null,
        profile_completed: false,
      };
      await supabase.from('users').upsert(profileRow);
      return mapSupabaseProfile(profileRow);
    }

    const users = await readJson<StoredLocalUser[]>(STORAGE_KEYS.users, []);
    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists. Please log in instead.');
    }

    const salt = generateId('salt');
    const passwordHash = await hashPassword(input.password, salt);
    const newUser: StoredLocalUser = {
      id: generateId('usr'),
      fullName,
      email,
      organization: input.organization?.trim() || undefined,
      jobRole: input.jobRole?.trim() || undefined,
      preferredCheckInDay: 'Sunday',
      notificationsEnabled: true,
      profileCompleted: false,
      createdAt: new Date().toISOString(),
      passwordHash,
      salt,
    };

    users.push(newUser);
    await writeJson(STORAGE_KEYS.users, users);
    await writeJson(STORAGE_KEYS.settings(newUser.id), getDefaultSettings(newUser.id));

    const session: StoredSession = {
      userId: newUser.id,
      email: newUser.email,
      rememberMe: true,
      createdAt: new Date().toISOString(),
    };
    await setSecureItem(STORAGE_KEYS.session, JSON.stringify(session));

    return stripSensitive(newUser);
  },

  async login(emailInput: string, password: string, rememberMe = true): Promise<UserProfile> {
    const email = emailInput.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Invalid credentials. Please try again.');
      if (rememberMe) {
        await writeJson(STORAGE_KEYS.rememberEmail, email);
      }
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();
      return profile
        ? mapSupabaseProfile(profile)
        : {
            id: data.user.id,
            fullName: String(data.user.user_metadata?.full_name ?? 'Member'),
            email: data.user.email ?? email,
            profileCompleted: true,
            createdAt: data.user.created_at,
          };
    }

    const users = await readJson<StoredLocalUser[]>(STORAGE_KEYS.users, []);
    const found = users.find((u) => u.email.toLowerCase() === email);
    if (!found) {
      throw new Error('No account found with that email address.');
    }

    const attemptedHash = await hashPassword(password, found.salt);
    if (attemptedHash !== found.passwordHash) {
      throw new Error('Incorrect password. Please check and try again.');
    }

    if (rememberMe) {
      await writeJson(STORAGE_KEYS.rememberEmail, email);
    } else {
      await writeJson(STORAGE_KEYS.rememberEmail, '');
    }

    const session: StoredSession = {
      userId: found.id,
      email: found.email,
      rememberMe,
      createdAt: new Date().toISOString(),
    };
    await setSecureItem(STORAGE_KEYS.session, JSON.stringify(session));

    return stripSensitive(found);
  },

  async getRememberedEmail(): Promise<string> {
    return readJson<string>(STORAGE_KEYS.rememberEmail, '');
  },

  async logout(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    await deleteSecureItem(STORAGE_KEYS.session);
  },

  async updateProfile(userId: string, patch: Partial<UserProfile>): Promise<UserProfile> {
    if (isSupabaseConfigured && supabase) {
      const updateRow: Record<string, unknown> = {};
      if (patch.fullName !== undefined) updateRow.full_name = patch.fullName.trim();
      if (patch.jobRole !== undefined) updateRow.job_role = patch.jobRole.trim() || null;
      if (patch.organization !== undefined) updateRow.organization = patch.organization.trim() || null;
      if (patch.industry !== undefined) updateRow.industry = patch.industry || null;
      if (patch.workArrangement !== undefined) updateRow.work_arrangement = patch.workArrangement || null;
      if (patch.typicalWorkingHours !== undefined) updateRow.typical_working_hours = patch.typicalWorkingHours || null;
      if (patch.preferredCheckInDay !== undefined) updateRow.preferred_checkin_day = patch.preferredCheckInDay;
      if (patch.notificationsEnabled !== undefined) updateRow.notifications_enabled = patch.notificationsEnabled;
      if (patch.profileCompleted !== undefined) updateRow.profile_completed = patch.profileCompleted;

      const { data, error } = await supabase
        .from('users')
        .update(updateRow)
        .eq('id', userId)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return mapSupabaseProfile(data);
    }

    const users = await readJson<StoredLocalUser[]>(STORAGE_KEYS.users, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('Account not found.');

    users[idx] = {
      ...users[idx],
      ...patch,
      fullName: patch.fullName !== undefined ? patch.fullName.trim() : users[idx].fullName,
    };
    await writeJson(STORAGE_KEYS.users, users);
    return stripSensitive(users[idx]);
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long.');
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      return;
    }

    const users = await readJson<StoredLocalUser[]>(STORAGE_KEYS.users, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('Account not found.');

    const currentHash = await hashPassword(currentPassword, users[idx].salt);
    if (currentHash !== users[idx].passwordHash) {
      throw new Error('Your current password is incorrect.');
    }

    const newSalt = generateId('salt');
    users[idx].salt = newSalt;
    users[idx].passwordHash = await hashPassword(newPassword, newSalt);
    await writeJson(STORAGE_KEYS.users, users);
  },

  async requestPasswordReset(emailInput: string): Promise<{ message: string; isLocal: boolean }> {
    const email = emailInput.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw new Error(error.message);
      return {
        message: 'A password reset link has been sent to your email address.',
        isLocal: false,
      };
    }

    const users = await readJson<StoredLocalUser[]>(STORAGE_KEYS.users, []);
    const exists = users.some((u) => u.email.toLowerCase() === email);
    if (!exists) {
      throw new Error('We could not find a local account with that email address.');
    }
    return {
      message:
        'Password reset emails require a connected Supabase backend. In offline mode, you can set a new password directly below or from Settings → Change Password.',
      isLocal: true,
    };
  },

  async resetLocalPassword(emailInput: string, newPassword: string): Promise<void> {
    const email = emailInput.trim().toLowerCase();
    if (newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }
    const users = await readJson<StoredLocalUser[]>(STORAGE_KEYS.users, []);
    const idx = users.findIndex((u) => u.email.toLowerCase() === email);
    if (idx === -1) throw new Error('Account not found.');
    const salt = generateId('salt');
    users[idx].salt = salt;
    users[idx].passwordHash = await hashPassword(newPassword, salt);
    await writeJson(STORAGE_KEYS.users, users);
  },

  async getSettings(userId: string): Promise<UserSettings> {
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      if (data) {
        return {
          userId: String(data.user_id),
          theme: (data.theme as UserSettings['theme']) ?? 'system',
          notificationsEnabled: Boolean(data.notifications_enabled ?? true),
          weeklyCheckInReminder: Boolean(data.weekly_checkin_reminder ?? true),
          dailyMoodReminder: Boolean(data.daily_mood_reminder ?? false),
          breakReminders: Boolean(data.break_reminders ?? false),
          breakIntervalMinutes: Number(data.break_interval_minutes ?? 60),
          progressNotification: Boolean(data.progress_notification ?? true),
          monthlyReportNotification: Boolean(data.monthly_report_notification ?? true),
          reminderTime: String(data.reminder_time ?? '18:00'),
          checkinDay: String(data.checkin_day ?? 'Sunday'),
          shareConsentConfirmed: Boolean(data.share_consent_confirmed ?? false),
          updatedAt: String(data.updated_at ?? new Date().toISOString()),
        };
      }
    }
    const stored = await readJson<UserSettings | null>(STORAGE_KEYS.settings(userId), null);
    return stored ? { ...getDefaultSettings(userId), ...stored } : getDefaultSettings(userId);
  },

  async saveSettings(settings: UserSettings): Promise<UserSettings> {
    const updated: UserSettings = { ...settings, updatedAt: new Date().toISOString() };
    await writeJson(STORAGE_KEYS.settings(settings.userId), updated);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('user_settings').upsert({
        user_id: updated.userId,
        theme: updated.theme,
        notifications_enabled: updated.notificationsEnabled,
        weekly_checkin_reminder: updated.weeklyCheckInReminder,
        daily_mood_reminder: updated.dailyMoodReminder,
        break_reminders: updated.breakReminders,
        break_interval_minutes: updated.breakIntervalMinutes,
        progress_notification: updated.progressNotification,
        monthly_report_notification: updated.monthlyReportNotification,
        reminder_time: updated.reminderTime,
        checkin_day: updated.checkinDay,
        share_consent_confirmed: updated.shareConsentConfirmed,
        updated_at: updated.updatedAt,
      });
    }
    return updated;
  },

  async deleteAccount(userId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('users').delete().eq('id', userId);
      await supabase.auth.signOut();
    }
    await purgeUserLocalData(userId);
    const users = await readJson<StoredLocalUser[]>(STORAGE_KEYS.users, []);
    await writeJson(
      STORAGE_KEYS.users,
      users.filter((u) => u.id !== userId)
    );
    await deleteSecureItem(STORAGE_KEYS.session);
  },
};
