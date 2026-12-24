import { AssessmentRecord } from '../types';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: { email?: string } | undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  CheckInTab: undefined;
  AnalyticsTab: undefined;
  WellnessTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  ProfileSetup: undefined;
  WeeklyAssessment: undefined;
  AssessmentResult: { assessment: AssessmentRecord; previousAssessment?: AssessmentRecord };
  Recommendations: undefined;
  AssessmentHistory: undefined;
  MonthlyReport: undefined;
  MoodCheckIn: undefined;
  EnergyTracker: undefined;
  BreathingExercise: undefined;
  Journal: undefined;
  Settings: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  NotificationSettings: undefined;
};
