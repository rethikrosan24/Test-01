import { AssessmentCategory, AssessmentQuestion, ScaleOption } from '../types';
import { palette } from '../theme/colors';

export const CATEGORY_ORDER: AssessmentCategory[] = ['workload', 'sleep', 'control', 'recovery'];

export const CATEGORY_META: Record<
  AssessmentCategory,
  {
    key: AssessmentCategory;
    label: string;
    shortLabel: string;
    prompt: string;
    icon: string;
    color: string;
    bgLight: string;
    bgDark: string;
  }
> = {
  workload: {
    key: 'workload',
    label: 'Workload',
    shortLabel: 'Workload',
    prompt: 'Is your workload manageable?',
    icon: 'briefcase-outline',
    color: palette.workload,
    bgLight: '#EFEAFF',
    bgDark: '#27204D',
  },
  sleep: {
    key: 'sleep',
    label: 'Sleep',
    shortLabel: 'Sleep',
    prompt: 'Are you getting sufficient quality sleep?',
    icon: 'moon-outline',
    color: palette.sleep,
    bgLight: '#E8F0FE',
    bgDark: '#1C2A45',
  },
  control: {
    key: 'control',
    label: 'Control',
    shortLabel: 'Control',
    prompt: 'Do you have control over your work?',
    icon: 'options-outline',
    color: palette.control,
    bgLight: '#E2F7F3',
    bgDark: '#163632',
  },
  recovery: {
    key: 'recovery',
    label: 'Recovery',
    shortLabel: 'Recovery',
    prompt: 'Are you getting enough time to recharge?',
    icon: 'leaf-outline',
    color: palette.recovery,
    bgLight: '#FEF4E4',
    bgDark: '#3A2D19',
  },
};

export const FREQUENCY_SCALE: ScaleOption[] = [
  { value: 1, label: 'Never', shortLabel: 'Never' },
  { value: 2, label: 'Rarely', shortLabel: 'Rarely' },
  { value: 3, label: 'Sometimes', shortLabel: 'Sometimes' },
  { value: 4, label: 'Often', shortLabel: 'Often' },
  { value: 5, label: 'Always', shortLabel: 'Always' },
];

export const MANAGEABILITY_SCALE: ScaleOption[] = [
  { value: 1, label: 'Not at all manageable', shortLabel: 'Very hard' },
  { value: 2, label: 'Rarely manageable', shortLabel: 'Hard' },
  { value: 3, label: 'Somewhat manageable', shortLabel: 'Moderate' },
  { value: 4, label: 'Mostly manageable', shortLabel: 'Good' },
  { value: 5, label: 'Completely manageable', shortLabel: 'Great' },
];

export const QUALITY_SCALE: ScaleOption[] = [
  { value: 1, label: 'Very poor', shortLabel: 'Very poor' },
  { value: 2, label: 'Poor', shortLabel: 'Poor' },
  { value: 3, label: 'Fair', shortLabel: 'Fair' },
  { value: 4, label: 'Good', shortLabel: 'Good' },
  { value: 5, label: 'Excellent', shortLabel: 'Excellent' },
];

export function getScaleOptions(question: AssessmentQuestion): ScaleOption[] {
  if (question.scaleType === 'manageability') return MANAGEABILITY_SCALE;
  if (question.scaleType === 'quality') return QUALITY_SCALE;
  return FREQUENCY_SCALE;
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // Workload (4)
  {
    id: 'w1',
    category: 'workload',
    order: 1,
    text: 'How manageable was your workload this week?',
    helperText: 'Consider the volume, complexity, and pacing of your tasks.',
    polarity: 'positive',
    scaleType: 'manageability',
  },
  {
    id: 'w2',
    category: 'workload',
    order: 2,
    text: 'Did you have enough time to complete your assigned tasks?',
    helperText: 'Think about realistic deadlines within your normal schedule.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
  {
    id: 'w3',
    category: 'workload',
    order: 3,
    text: 'How frequently did you feel overwhelmed by work?',
    helperText: 'Higher frequency increases your workload stress indicator.',
    polarity: 'negative',
    scaleType: 'frequency',
  },
  {
    id: 'w4',
    category: 'workload',
    order: 4,
    text: 'Did you have to work beyond your regular working hours?',
    helperText: 'Include late evenings, early mornings, or weekend work.',
    polarity: 'negative',
    scaleType: 'frequency',
  },

  // Sleep (4)
  {
    id: 's1',
    category: 'sleep',
    order: 1,
    text: 'How would you rate your sleep quality this week?',
    helperText: 'Reflect on how restful and uninterrupted your nights felt.',
    polarity: 'positive',
    scaleType: 'quality',
  },
  {
    id: 's2',
    category: 'sleep',
    order: 2,
    text: 'Did you get sufficient sleep on most days?',
    helperText: 'Aim to reflect honestly on your typical weekday nights.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
  {
    id: 's3',
    category: 'sleep',
    order: 3,
    text: 'Did work-related thoughts disturb your sleep?',
    helperText: 'Include trouble falling asleep or waking up thinking about work.',
    polarity: 'negative',
    scaleType: 'frequency',
  },
  {
    id: 's4',
    category: 'sleep',
    order: 4,
    text: 'Did you feel refreshed after waking up?',
    helperText: 'Notice whether your mornings began with steady energy.',
    polarity: 'positive',
    scaleType: 'frequency',
  },

  // Control (4)
  {
    id: 'c1',
    category: 'control',
    order: 1,
    text: 'Did you have control over how you organized your work?',
    helperText: 'Consider your freedom to sequence tasks and choose your approach.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
  {
    id: 'c2',
    category: 'control',
    order: 2,
    text: 'Were you able to prioritize your tasks effectively?',
    helperText: 'Think about clarity around what mattered most each day.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
  {
    id: 'c3',
    category: 'control',
    order: 3,
    text: 'Did you feel comfortable setting boundaries at work?',
    helperText: 'For example, declining low-priority requests or flagging capacity.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
  {
    id: 'c4',
    category: 'control',
    order: 4,
    text: 'Could you take breaks when necessary?',
    helperText: 'Include short pauses to stretch, eat, or step away from screens.',
    polarity: 'positive',
    scaleType: 'frequency',
  },

  // Recovery (4)
  {
    id: 'r1',
    category: 'recovery',
    order: 1,
    text: 'Did you get sufficient time to relax after work?',
    helperText: 'Think about calm, unscheduled downtime in your evenings.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
  {
    id: 'r2',
    category: 'recovery',
    order: 2,
    text: 'Were you able to disconnect from work during personal time?',
    helperText: 'Stepping away from emails, chats, and mental task lists.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
  {
    id: 'r3',
    category: 'recovery',
    order: 3,
    text: 'Did you participate in activities that helped you recharge?',
    helperText: 'Hobbies, movement, time with loved ones, or quiet rest.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
  {
    id: 'r4',
    category: 'recovery',
    order: 4,
    text: 'Did you feel mentally refreshed during the week?',
    helperText: 'Reflect on moments of clarity, calm, or renewed focus.',
    polarity: 'positive',
    scaleType: 'frequency',
  },
];

export const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const WORK_ARRANGEMENTS = ['Remote', 'Hybrid', 'Office'] as const;

export const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Design & Media',
  'Consulting',
  'Operations',
  'Retail & Hospitality',
  'Public Sector',
  'Other',
];

export const WORKING_HOURS_OPTIONS = [
  'Under 30 hrs/week',
  '30–40 hrs/week',
  '40–45 hrs/week',
  '45–50 hrs/week',
  '50+ hrs/week',
];

export const WELLNESS_DISCLAIMER =
  'BurnoutRadar is a personal wellness self-monitoring tool, not a medical diagnostic application. It does not diagnose, treat, or clinically predict burnout. Scores are application-defined indicators based solely on your self-reported responses.';
