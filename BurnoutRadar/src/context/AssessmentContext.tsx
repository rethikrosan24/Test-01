import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AssessmentCategory,
  AssessmentDraft,
  AssessmentRecord,
  JournalEntry,
  MoodEntry,
  MoodType,
  RecommendationItem,
  WellnessGoal,
} from '../types';
import { assessmentService } from '../services/assessmentService';
import { recommendationService } from '../services/recommendationService';
import { wellnessService } from '../services/wellnessService';
import { useAuth } from './AuthContext';

interface AssessmentContextValue {
  assessments: AssessmentRecord[];
  draft: AssessmentDraft | null;
  recommendations: RecommendationItem[];
  moods: MoodEntry[];
  journal: JournalEntry[];
  goals: WellnessGoal[];
  refreshing: boolean;
  refreshAll: () => Promise<void>;
  submitAssessment: (input: {
    answers: Record<string, 1 | 2 | 3 | 4 | 5>;
    reflectionNote?: string;
    workLifeBalance?: number;
  }) => Promise<AssessmentRecord>;
  saveDraft: (draft: Omit<AssessmentDraft, 'userId' | 'updatedAt'>) => Promise<void>;
  clearDraft: () => Promise<void>;
  deleteAssessment: (id: string) => Promise<void>;
  clearAllAssessments: () => Promise<void>;
  toggleRecommendationComplete: (id: string) => Promise<void>;
  toggleRecommendationFavorite: (id: string) => Promise<void>;
  addRecommendationFromTemplate: (templateId: string) => Promise<void>;
  addMoodEntry: (input: { mood: MoodType; energyLevel: 1 | 2 | 3 | 4 | 5; notes?: string }) => Promise<void>;
  deleteMoodEntry: (id: string) => Promise<void>;
  saveJournalEntry: (input: { id?: string; title: string; content: string }) => Promise<void>;
  deleteJournalEntry: (id: string) => Promise<void>;
  addGoal: (input: { title: string; category: AssessmentCategory; targetPerWeek: number }) => Promise<void>;
  incrementGoal: (id: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
}

const AssessmentContext = createContext<AssessmentContextValue | null>(null);

export function AssessmentProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [draft, setDraft] = useState<AssessmentDraft | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [goals, setGoals] = useState<WellnessGoal[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const refreshAll = useCallback(async () => {
    if (!user) {
      setAssessments([]);
      setDraft(null);
      setRecommendations([]);
      setMoods([]);
      setJournal([]);
      setGoals([]);
      return;
    }
    setRefreshing(true);
    try {
      const [asmList, currentDraft, recList, moodList, journalList, goalList] = await Promise.all([
        assessmentService.list(user.id),
        assessmentService.getDraft(user.id),
        recommendationService.list(user.id),
        wellnessService.listMoods(user.id),
        wellnessService.listJournal(user.id),
        wellnessService.listGoals(user.id),
      ]);
      setAssessments(asmList);
      setDraft(currentDraft);
      setRecommendations(recList);
      setMoods(moodList);
      setJournal(journalList);
      setGoals(goalList);
    } finally {
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const submitAssessment = useCallback(
    async (input: {
      answers: Record<string, 1 | 2 | 3 | 4 | 5>;
      reflectionNote?: string;
      workLifeBalance?: number;
    }) => {
      if (!user) throw new Error('Please sign in first.');
      const created = await assessmentService.submit({
        userId: user.id,
        answers: input.answers,
        reflectionNote: input.reflectionNote,
        workLifeBalance: input.workLifeBalance,
      });
      const updatedRecs = await recommendationService.generateForAssessment(user.id, created);
      setAssessments((prev) => [created, ...prev]);
      setRecommendations(updatedRecs);
      setDraft(null);
      return created;
    },
    [user]
  );

  const saveDraft = useCallback(
    async (input: Omit<AssessmentDraft, 'userId' | 'updatedAt'>) => {
      if (!user) return;
      const full: AssessmentDraft = {
        ...input,
        userId: user.id,
        updatedAt: new Date().toISOString(),
      };
      await assessmentService.saveDraft(full);
      setDraft(full);
    },
    [user]
  );

  const clearDraft = useCallback(async () => {
    if (!user) return;
    await assessmentService.clearDraft(user.id);
    setDraft(null);
  }, [user]);

  const deleteAssessment = useCallback(
    async (id: string) => {
      if (!user) return;
      await assessmentService.delete(user.id, id);
      setAssessments((prev) => prev.filter((a) => a.id !== id));
    },
    [user]
  );

  const clearAllAssessments = useCallback(async () => {
    if (!user) return;
    await assessmentService.clearAll(user.id);
    setAssessments([]);
    setDraft(null);
  }, [user]);

  const toggleRecommendationComplete = useCallback(
    async (id: string) => {
      if (!user) return;
      const updated = await recommendationService.toggleComplete(user.id, id);
      setRecommendations(updated);
    },
    [user]
  );

  const toggleRecommendationFavorite = useCallback(
    async (id: string) => {
      if (!user) return;
      const updated = await recommendationService.toggleFavorite(user.id, id);
      setRecommendations(updated);
    },
    [user]
  );

  const addRecommendationFromTemplate = useCallback(
    async (templateId: string) => {
      if (!user) return;
      const updated = await recommendationService.addFromTemplate(user.id, templateId);
      setRecommendations(updated);
    },
    [user]
  );

  const addMoodEntry = useCallback(
    async (input: { mood: MoodType; energyLevel: 1 | 2 | 3 | 4 | 5; notes?: string }) => {
      if (!user) return;
      const entry = await wellnessService.addMood({ userId: user.id, ...input });
      setMoods((prev) => [entry, ...prev]);
    },
    [user]
  );

  const deleteMoodEntry = useCallback(
    async (id: string) => {
      if (!user) return;
      await wellnessService.deleteMood(user.id, id);
      setMoods((prev) => prev.filter((m) => m.id !== id));
    },
    [user]
  );

  const saveJournalEntry = useCallback(
    async (input: { id?: string; title: string; content: string }) => {
      if (!user) return;
      await wellnessService.saveJournalEntry({ userId: user.id, ...input });
      const list = await wellnessService.listJournal(user.id);
      setJournal(list);
    },
    [user]
  );

  const deleteJournalEntry = useCallback(
    async (id: string) => {
      if (!user) return;
      await wellnessService.deleteJournalEntry(user.id, id);
      setJournal((prev) => prev.filter((e) => e.id !== id));
    },
    [user]
  );

  const addGoal = useCallback(
    async (input: { title: string; category: AssessmentCategory; targetPerWeek: number }) => {
      if (!user) return;
      const g = await wellnessService.addGoal({ userId: user.id, ...input });
      setGoals((prev) => [g, ...prev]);
    },
    [user]
  );

  const incrementGoal = useCallback(
    async (id: string) => {
      if (!user) return;
      const updated = await wellnessService.incrementGoal(user.id, id);
      setGoals(updated);
    },
    [user]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      if (!user) return;
      const updated = await wellnessService.deleteGoal(user.id, id);
      setGoals(updated);
    },
    [user]
  );

  return (
    <AssessmentContext.Provider
      value={{
        assessments,
        draft,
        recommendations,
        moods,
        journal,
        goals,
        refreshing,
        refreshAll,
        submitAssessment,
        saveDraft,
        clearDraft,
        deleteAssessment,
        clearAllAssessments,
        toggleRecommendationComplete,
        toggleRecommendationFavorite,
        addRecommendationFromTemplate,
        addMoodEntry,
        deleteMoodEntry,
        saveJournalEntry,
        deleteJournalEntry,
        addGoal,
        incrementGoal,
        deleteGoal,
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessments() {
  const ctx = useContext(AssessmentContext);
  if (!ctx) throw new Error('useAssessments must be used within AssessmentProvider');
  return ctx;
}
