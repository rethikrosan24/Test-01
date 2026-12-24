import { supabase, isSupabaseConfigured } from '../config/supabase';
import { AssessmentDraft, AssessmentRecord } from '../types';
import { calculateAssessmentScore } from '../utils/scoringUtils';
import { toLocalDateString } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';
import { STORAGE_KEYS, readJson, writeJson, removeKey } from './storageService';

const inFlightSubmissions = new Set<string>();

function sortByDateDesc(items: AssessmentRecord[]): AssessmentRecord[] {
  return [...items].sort((a, b) => {
    if (a.assessmentDate !== b.assessmentDate) {
      return a.assessmentDate > b.assessmentDate ? -1 : 1;
    }
    return a.createdAt > b.createdAt ? -1 : 1;
  });
}

export const assessmentService = {
  async list(userId: string): Promise<AssessmentRecord[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('assessments')
          .select('*, assessment_responses(*)')
          .eq('user_id', userId)
          .order('assessment_date', { ascending: false });
        if (!error && data) {
          return data.map((row) => ({
            id: String(row.id),
            userId: String(row.user_id),
            overallScore: Number(row.overall_score),
            riskLevel: row.risk_level,
            categoryScores: {
              workload: Number(row.workload_score),
              sleep: Number(row.sleep_score),
              control: Number(row.control_score),
              recovery: Number(row.recovery_score),
            },
            responses: Array.isArray(row.assessment_responses)
              ? row.assessment_responses.map((r: Record<string, unknown>) => ({
                  questionId: String(r.question_id),
                  category: r.category as AssessmentRecord['highestRiskCategory'],
                  responseValue: Number(r.response_value) as 1 | 2 | 3 | 4 | 5,
                  calculatedRisk: Number(r.calculated_risk),
                }))
              : [],
            highestRiskCategory: row.highest_risk_category,
            strongestCategory: row.strongest_category,
            reflectionNote: row.reflection_note ? String(row.reflection_note) : undefined,
            workLifeBalance: row.work_life_balance ? Number(row.work_life_balance) : undefined,
            assessmentDate: String(row.assessment_date),
            createdAt: String(row.created_at),
          }));
        }
      } catch {
        // Fallback to local cache when offline
      }
    }

    const items = await readJson<AssessmentRecord[]>(STORAGE_KEYS.assessments(userId), []);
    return sortByDateDesc(items);
  },

  async submit(input: {
    userId: string;
    answers: Record<string, 1 | 2 | 3 | 4 | 5>;
    reflectionNote?: string;
    workLifeBalance?: number;
    assessmentDate?: string;
  }): Promise<AssessmentRecord> {
    if (inFlightSubmissions.has(input.userId)) {
      throw new Error('Your assessment is already being submitted. Please wait a moment.');
    }
    inFlightSubmissions.add(input.userId);

    try {
      const computed = calculateAssessmentScore(input.answers);
      const record: AssessmentRecord = {
        id: generateId('asm'),
        userId: input.userId,
        overallScore: computed.overallScore,
        riskLevel: computed.riskLevel,
        categoryScores: computed.categoryScores,
        responses: computed.responses,
        highestRiskCategory: computed.highestRiskCategory,
        strongestCategory: computed.strongestCategory,
        reflectionNote: input.reflectionNote?.trim() || undefined,
        workLifeBalance: input.workLifeBalance,
        assessmentDate: input.assessmentDate || toLocalDateString(new Date()),
        createdAt: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase) {
        const { data: inserted, error } = await supabase
          .from('assessments')
          .insert({
            user_id: record.userId,
            overall_score: record.overallScore,
            risk_level: record.riskLevel,
            workload_score: record.categoryScores.workload,
            sleep_score: record.categoryScores.sleep,
            control_score: record.categoryScores.control,
            recovery_score: record.categoryScores.recovery,
            highest_risk_category: record.highestRiskCategory,
            strongest_category: record.strongestCategory,
            reflection_note: record.reflectionNote ?? null,
            work_life_balance: record.workLifeBalance ?? null,
            assessment_date: record.assessmentDate,
          })
          .select('id, created_at')
          .single();

        if (!error && inserted) {
          record.id = String(inserted.id);
          record.createdAt = String(inserted.created_at);
          await supabase.from('assessment_responses').insert(
            record.responses.map((r) => ({
              assessment_id: record.id,
              user_id: record.userId,
              question_id: r.questionId,
              category: r.category,
              response_value: r.responseValue,
              calculated_risk: r.calculatedRisk,
            }))
          );
        }
      }

      const existing = await readJson<AssessmentRecord[]>(STORAGE_KEYS.assessments(input.userId), []);
      await writeJson(STORAGE_KEYS.assessments(input.userId), sortByDateDesc([record, ...existing]));
      await removeKey(STORAGE_KEYS.draft(input.userId));
      return record;
    } finally {
      inFlightSubmissions.delete(input.userId);
    }
  },

  async delete(userId: string, assessmentId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('assessments').delete().eq('id', assessmentId).eq('user_id', userId);
    }
    const existing = await readJson<AssessmentRecord[]>(STORAGE_KEYS.assessments(userId), []);
    await writeJson(
      STORAGE_KEYS.assessments(userId),
      existing.filter((item) => item.id !== assessmentId)
    );
  },

  async clearAll(userId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('assessments').delete().eq('user_id', userId);
    }
    await removeKey(STORAGE_KEYS.assessments(userId));
    await removeKey(STORAGE_KEYS.draft(userId));
  },

  async getDraft(userId: string): Promise<AssessmentDraft | null> {
    return readJson<AssessmentDraft | null>(STORAGE_KEYS.draft(userId), null);
  },

  async saveDraft(draft: AssessmentDraft): Promise<void> {
    await writeJson(STORAGE_KEYS.draft(draft.userId), {
      ...draft,
      updatedAt: new Date().toISOString(),
    });
  },

  async clearDraft(userId: string): Promise<void> {
    await removeKey(STORAGE_KEYS.draft(userId));
  },
};
