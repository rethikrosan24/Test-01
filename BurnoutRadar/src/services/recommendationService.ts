import { supabase, isSupabaseConfigured } from '../config/supabase';
import { AssessmentCategory, AssessmentRecord, RecommendationItem } from '../types';
import { RECOMMENDATION_TEMPLATES } from '../constants/recommendations';
import { generateId } from '../utils/idUtils';
import { selectPriorityTemplates } from '../utils/recommendationUtils';
import { STORAGE_KEYS, readJson, writeJson } from './storageService';

export { selectPriorityTemplates };

export const recommendationService = {
  async list(userId: string): Promise<RecommendationItem[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('recommendations')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });
        if (!error && data) {
          return data.map((row) => ({
            id: String(row.id),
            userId: String(row.user_id),
            templateId: row.template_id ? String(row.template_id) : undefined,
            category: row.category as AssessmentCategory,
            title: String(row.title),
            description: String(row.description),
            cadence: (row.cadence as 'daily' | 'weekly') ?? 'daily',
            durationLabel: String(row.duration_label ?? '5 min'),
            completed: Boolean(row.completed),
            isFavorite: Boolean(row.is_favorite),
            completedAt: row.completed_at ? String(row.completed_at) : undefined,
            createdAt: String(row.created_at),
          }));
        }
      } catch {
        // Fallback to local
      }
    }
    return readJson<RecommendationItem[]>(STORAGE_KEYS.recommendations(userId), []);
  },

  async generateForAssessment(userId: string, assessment: AssessmentRecord): Promise<RecommendationItem[]> {
    const existing = await this.list(userId);
    const chosen = selectPriorityTemplates(assessment);
    const existingTemplates = new Set(existing.filter((e) => !e.completed).map((e) => e.templateId));

    const newItems: RecommendationItem[] = [];
    for (const tpl of chosen) {
      if (existingTemplates.has(tpl.id)) continue;
      const item: RecommendationItem = {
        id: generateId('rec'),
        userId,
        templateId: tpl.id,
        category: tpl.category,
        title: tpl.title,
        description: tpl.description,
        cadence: tpl.cadence,
        durationLabel: tpl.durationLabel,
        completed: false,
        isFavorite: false,
        createdAt: new Date().toISOString(),
      };
      newItems.push(item);
    }

    if (newItems.length > 0) {
      if (isSupabaseConfigured && supabase) {
        await supabase.from('recommendations').insert(
          newItems.map((item) => ({
            user_id: item.userId,
            template_id: item.templateId ?? null,
            category: item.category,
            title: item.title,
            description: item.description,
            cadence: item.cadence,
            duration_label: item.durationLabel,
            completed: false,
            is_favorite: false,
          }))
        );
      }
      const updated = [...newItems, ...existing];
      await writeJson(STORAGE_KEYS.recommendations(userId), updated);
      return updated;
    }

    return existing;
  },

  async toggleComplete(userId: string, id: string): Promise<RecommendationItem[]> {
    const list = await readJson<RecommendationItem[]>(STORAGE_KEYS.recommendations(userId), []);
    const updated = list.map((item) => {
      if (item.id !== id) return item;
      const nextCompleted = !item.completed;
      return {
        ...item,
        completed: nextCompleted,
        completedAt: nextCompleted ? new Date().toISOString() : undefined,
      };
    });
    const target = updated.find((i) => i.id === id);
    if (isSupabaseConfigured && supabase && target) {
      await supabase
        .from('recommendations')
        .update({ completed: target.completed, completed_at: target.completedAt ?? null })
        .eq('id', id)
        .eq('user_id', userId);
    }
    await writeJson(STORAGE_KEYS.recommendations(userId), updated);
    return updated;
  },

  async toggleFavorite(userId: string, id: string): Promise<RecommendationItem[]> {
    const list = await readJson<RecommendationItem[]>(STORAGE_KEYS.recommendations(userId), []);
    const updated = list.map((item) =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    );
    const target = updated.find((i) => i.id === id);
    if (isSupabaseConfigured && supabase && target) {
      await supabase
        .from('recommendations')
        .update({ is_favorite: target.isFavorite })
        .eq('id', id)
        .eq('user_id', userId);
    }
    await writeJson(STORAGE_KEYS.recommendations(userId), updated);
    return updated;
  },

  async addFromTemplate(userId: string, templateId: string): Promise<RecommendationItem[]> {
    const tpl = RECOMMENDATION_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return this.list(userId);
    const list = await readJson<RecommendationItem[]>(STORAGE_KEYS.recommendations(userId), []);
    if (list.some((i) => i.templateId === templateId && !i.completed)) {
      return list;
    }
    const newItem: RecommendationItem = {
      id: generateId('rec'),
      userId,
      templateId: tpl.id,
      category: tpl.category,
      title: tpl.title,
      description: tpl.description,
      cadence: tpl.cadence,
      durationLabel: tpl.durationLabel,
      completed: false,
      isFavorite: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...list];
    if (isSupabaseConfigured && supabase) {
      await supabase.from('recommendations').insert({
        user_id: userId,
        template_id: tpl.id,
        category: tpl.category,
        title: tpl.title,
        description: tpl.description,
        cadence: tpl.cadence,
        duration_label: tpl.durationLabel,
        completed: false,
        is_favorite: false,
      });
    }
    await writeJson(STORAGE_KEYS.recommendations(userId), updated);
    return updated;
  },

  getLibraryByCategory(category: AssessmentCategory) {
    return RECOMMENDATION_TEMPLATES.filter((t) => t.category === category);
  },
};
