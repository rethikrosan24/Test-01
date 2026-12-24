import { supabase, isSupabaseConfigured } from '../config/supabase';
import { AssessmentCategory, JournalEntry, MoodEntry, MoodType, WellnessGoal } from '../types';
import { getWeekStartKey, toLocalDateString } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';
import { STORAGE_KEYS, readJson, writeJson } from './storageService';

export const wellnessService = {
  // ---- Mood & Energy ----
  async listMoods(userId: string): Promise<MoodEntry[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('mood_entries')
          .select('*')
          .eq('user_id', userId)
          .order('entry_date', { ascending: false });
        if (!error && data) {
          return data.map((row) => ({
            id: String(row.id),
            userId: String(row.user_id),
            mood: row.mood as MoodType,
            energyLevel: Number(row.energy_level) as 1 | 2 | 3 | 4 | 5,
            notes: row.notes ? String(row.notes) : undefined,
            entryDate: String(row.entry_date),
            createdAt: String(row.created_at),
          }));
        }
      } catch {
        // Fallback
      }
    }
    const items = await readJson<MoodEntry[]>(STORAGE_KEYS.moods(userId), []);
    return [...items].sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1));
  },

  async addMood(input: {
    userId: string;
    mood: MoodType;
    energyLevel: 1 | 2 | 3 | 4 | 5;
    notes?: string;
    entryDate?: string;
  }): Promise<MoodEntry> {
    const entry: MoodEntry = {
      id: generateId('mood'),
      userId: input.userId,
      mood: input.mood,
      energyLevel: input.energyLevel,
      notes: input.notes?.trim() || undefined,
      entryDate: input.entryDate || toLocalDateString(new Date()),
      createdAt: new Date().toISOString(),
    };
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from('mood_entries')
        .insert({
          user_id: entry.userId,
          mood: entry.mood,
          energy_level: entry.energyLevel,
          notes: entry.notes ?? null,
          entry_date: entry.entryDate,
        })
        .select('id, created_at')
        .single();
      if (data) {
        entry.id = String(data.id);
        entry.createdAt = String(data.created_at);
      }
    }
    const list = await readJson<MoodEntry[]>(STORAGE_KEYS.moods(input.userId), []);
    await writeJson(STORAGE_KEYS.moods(input.userId), [entry, ...list]);
    return entry;
  },

  async deleteMood(userId: string, id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('mood_entries').delete().eq('id', id).eq('user_id', userId);
    }
    const list = await readJson<MoodEntry[]>(STORAGE_KEYS.moods(userId), []);
    await writeJson(
      STORAGE_KEYS.moods(userId),
      list.filter((m) => m.id !== id)
    );
  },

  // ---- Private Journal ----
  async listJournal(userId: string): Promise<JournalEntry[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('journal_entries')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });
        if (!error && data) {
          return data.map((row) => ({
            id: String(row.id),
            userId: String(row.user_id),
            title: String(row.title),
            content: String(row.content),
            createdAt: String(row.created_at),
            updatedAt: String(row.updated_at),
          }));
        }
      } catch {
        // Fallback
      }
    }
    const items = await readJson<JournalEntry[]>(STORAGE_KEYS.journal(userId), []);
    return [...items].sort((a, b) => (a.updatedAt > b.updatedAt ? -1 : 1));
  },

  async saveJournalEntry(input: {
    userId: string;
    id?: string;
    title: string;
    content: string;
  }): Promise<JournalEntry> {
    const now = new Date().toISOString();
    const list = await readJson<JournalEntry[]>(STORAGE_KEYS.journal(input.userId), []);

    if (input.id) {
      const idx = list.findIndex((e) => e.id === input.id);
      if (idx !== -1) {
        const updated: JournalEntry = {
          ...list[idx],
          title: input.title.trim(),
          content: input.content.trim(),
          updatedAt: now,
        };
        list[idx] = updated;
        if (isSupabaseConfigured && supabase) {
          await supabase
            .from('journal_entries')
            .update({ title: updated.title, content: updated.content, updated_at: now })
            .eq('id', updated.id)
            .eq('user_id', input.userId);
        }
        await writeJson(STORAGE_KEYS.journal(input.userId), list);
        return updated;
      }
    }

    const entry: JournalEntry = {
      id: generateId('jrn'),
      userId: input.userId,
      title: input.title.trim(),
      content: input.content.trim(),
      createdAt: now,
      updatedAt: now,
    };
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase
        .from('journal_entries')
        .insert({
          user_id: entry.userId,
          title: entry.title,
          content: entry.content,
        })
        .select('id, created_at, updated_at')
        .single();
      if (data) {
        entry.id = String(data.id);
        entry.createdAt = String(data.created_at);
        entry.updatedAt = String(data.updated_at);
      }
    }
    await writeJson(STORAGE_KEYS.journal(input.userId), [entry, ...list]);
    return entry;
  },

  async deleteJournalEntry(userId: string, id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('journal_entries').delete().eq('id', id).eq('user_id', userId);
    }
    const list = await readJson<JournalEntry[]>(STORAGE_KEYS.journal(userId), []);
    await writeJson(
      STORAGE_KEYS.journal(userId),
      list.filter((e) => e.id !== id)
    );
  },

  // ---- Personal Wellness Goals ----
  async listGoals(userId: string): Promise<WellnessGoal[]> {
    return readJson<WellnessGoal[]>(STORAGE_KEYS.goals(userId), []);
  },

  async addGoal(input: {
    userId: string;
    title: string;
    category: AssessmentCategory;
    targetPerWeek: number;
  }): Promise<WellnessGoal> {
    const goal: WellnessGoal = {
      id: generateId('goal'),
      userId: input.userId,
      title: input.title.trim(),
      category: input.category,
      targetPerWeek: Math.min(7, Math.max(1, input.targetPerWeek)),
      completedCount: 0,
      weekStart: getWeekStartKey(new Date()),
      createdAt: new Date().toISOString(),
    };
    const list = await readJson<WellnessGoal[]>(STORAGE_KEYS.goals(input.userId), []);
    await writeJson(STORAGE_KEYS.goals(input.userId), [goal, ...list]);
    return goal;
  },

  async incrementGoal(userId: string, id: string): Promise<WellnessGoal[]> {
    const list = await readJson<WellnessGoal[]>(STORAGE_KEYS.goals(userId), []);
    const updated = list.map((g) =>
      g.id === id ? { ...g, completedCount: Math.min(g.targetPerWeek, g.completedCount + 1) } : g
    );
    await writeJson(STORAGE_KEYS.goals(userId), updated);
    return updated;
  },

  async deleteGoal(userId: string, id: string): Promise<WellnessGoal[]> {
    const list = await readJson<WellnessGoal[]>(STORAGE_KEYS.goals(userId), []);
    const updated = list.filter((g) => g.id !== id);
    await writeJson(STORAGE_KEYS.goals(userId), updated);
    return updated;
  },
};
