export type RiskLevel = 'low' | 'moderate' | 'high' | 'very_high';

export type AssessmentCategory = 'workload' | 'sleep' | 'control' | 'recovery';

export type WorkArrangement = 'Remote' | 'Hybrid' | 'Office';

export type ThemePreference = 'light' | 'dark' | 'system';

export type MoodType = 'very_happy' | 'happy' | 'neutral' | 'stressed' | 'exhausted';

export type QuestionPolarity = 'positive' | 'negative';

export interface ScaleOption {
  value: 1 | 2 | 3 | 4 | 5;
  label: string;
  shortLabel: string;
}

export interface AssessmentQuestion {
  id: string;
  category: AssessmentCategory;
  order: number;
  text: string;
  helperText: string;
  polarity: QuestionPolarity;
  scaleType?: 'frequency' | 'quality' | 'manageability';
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  jobRole?: string;
  organization?: string;
  industry?: string;
  workArrangement?: WorkArrangement;
  typicalWorkingHours?: string;
  preferredCheckInDay?: string;
  notificationsEnabled?: boolean;
  profileCompleted?: boolean;
  createdAt: string;
}

export interface AssessmentResponseItem {
  questionId: string;
  category: AssessmentCategory;
  responseValue: 1 | 2 | 3 | 4 | 5;
  calculatedRisk: number;
}

export interface CategoryScore {
  category: AssessmentCategory;
  score: number;
  riskLevel: RiskLevel;
}

export interface AssessmentRecord {
  id: string;
  userId: string;
  overallScore: number;
  riskLevel: RiskLevel;
  categoryScores: Record<AssessmentCategory, number>;
  responses: AssessmentResponseItem[];
  highestRiskCategory: AssessmentCategory;
  strongestCategory: AssessmentCategory;
  reflectionNote?: string;
  workLifeBalance?: number;
  assessmentDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface AssessmentDraft {
  userId: string;
  currentIndex: number;
  answers: Record<string, 1 | 2 | 3 | 4 | 5>;
  reflectionNote: string;
  workLifeBalance: number;
  updatedAt: string;
}

export interface RecommendationItem {
  id: string;
  userId: string;
  templateId?: string;
  category: AssessmentCategory;
  title: string;
  description: string;
  cadence: 'daily' | 'weekly';
  durationLabel: string;
  completed: boolean;
  isFavorite: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface RecommendationTemplate {
  id: string;
  category: AssessmentCategory;
  title: string;
  description: string;
  cadence: 'daily' | 'weekly';
  durationLabel: string;
}

export interface MoodEntry {
  id: string;
  userId: string;
  mood: MoodType;
  energyLevel: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  entryDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface WellnessGoal {
  id: string;
  userId: string;
  title: string;
  category: AssessmentCategory;
  targetPerWeek: number;
  completedCount: number;
  weekStart: string;
  createdAt: string;
}

export interface UserSettings {
  userId: string;
  theme: ThemePreference;
  notificationsEnabled: boolean;
  weeklyCheckInReminder: boolean;
  dailyMoodReminder: boolean;
  breakReminders: boolean;
  breakIntervalMinutes: number;
  progressNotification: boolean;
  monthlyReportNotification: boolean;
  reminderTime: string; // HH:mm
  checkinDay: string; // e.g., Sunday
  shareConsentConfirmed: boolean;
  updatedAt: string;
}

export interface WellnessTip {
  id: string;
  category:
    | 'Stress management'
    | 'Work-life balance'
    | 'Sleep hygiene'
    | 'Productivity'
    | 'Mindfulness'
    | 'Healthy workplace habits';
  title: string;
  body: string;
  readTime: string;
}

export interface MonthlyReportSummary {
  periodLabel: string;
  year: number;
  monthIndex: number | null; // null means full range / selected year
  totalAssessments: number;
  averageScore: number | null;
  highestRiskCategory: AssessmentCategory | null;
  lowestRiskCategory: AssessmentCategory | null;
  categoryAverages: Record<AssessmentCategory, number> | null;
  completedActionsCount: number;
  totalActionsCount: number;
  assessments: AssessmentRecord[];
  observations: string[];
  generatedAt: string;
}

export interface SmartInsight {
  id: string;
  title: string;
  description: string;
  tone: 'positive' | 'warning' | 'neutral' | 'info';
  category?: AssessmentCategory;
}
