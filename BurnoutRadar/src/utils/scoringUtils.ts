import {
  AssessmentCategory,
  AssessmentQuestion,
  AssessmentResponseItem,
  QuestionPolarity,
  RiskLevel,
} from '../types';
import { ASSESSMENT_QUESTIONS, CATEGORY_ORDER } from '../constants/assessment';
import { palette } from '../theme/colors';

/**
 * Normalizes a 1–5 response to a 0–100 burnout risk value.
 * - Negative wording (e.g. overwhelmed, overtime, disturbed sleep):
 *     1 -> 0, 2 -> 25, 3 -> 50, 4 -> 75, 5 -> 100
 * - Positive wording (e.g. manageable workload, restful sleep, recovery time):
 *     1 -> 100, 2 -> 75, 3 -> 50, 4 -> 25, 5 -> 0
 */
export function normalizeQuestionRisk(value: 1 | 2 | 3 | 4 | 5, polarity: QuestionPolarity): number {
  const clamped = Math.min(5, Math.max(1, Math.round(value)));
  if (polarity === 'negative') {
    return Math.round(((clamped - 1) / 4) * 100);
  }
  return Math.round(((5 - clamped) / 4) * 100);
}

export function getRiskLevel(score: number): RiskLevel {
  const clamped = Math.min(100, Math.max(0, Math.round(score)));
  if (clamped <= 29) return 'low';
  if (clamped <= 59) return 'moderate';
  if (clamped <= 79) return 'high';
  return 'very_high';
}

export function getRiskMeta(level: RiskLevel): {
  label: string;
  shortLabel: string;
  range: string;
  color: string;
  bgLight: string;
  bgDark: string;
  description: string;
} {
  switch (level) {
    case 'low':
      return {
        label: 'Low Risk',
        shortLabel: 'Low',
        range: '0–29',
        color: palette.success,
        bgLight: palette.successLight,
        bgDark: '#19352A',
        description: 'Your recent responses suggest balanced energy and healthy recovery.',
      };
    case 'moderate':
      return {
        label: 'Moderate Risk',
        shortLabel: 'Moderate',
        range: '30–59',
        color: palette.warning,
        bgLight: palette.warningLight,
        bgDark: '#3A2E1A',
        description: 'Some early strain signals are appearing. Small adjustments can help.',
      };
    case 'high':
      return {
        label: 'High Risk',
        shortLabel: 'High',
        range: '60–79',
        color: palette.highOrange,
        bgLight: palette.highOrangeLight,
        bgDark: '#3A241A',
        description: 'Multiple areas need care. Consider setting firmer boundaries this week.',
      };
    case 'very_high':
      return {
        label: 'Very High Risk',
        shortLabel: 'Very High',
        range: '80–100',
        color: palette.highRisk,
        bgLight: palette.highRiskLight,
        bgDark: '#3A1E24',
        description: 'Your self-reported strain looks elevated. Prioritize rest and trusted support.',
      };
  }
}

export interface ComputedAssessmentScore {
  overallScore: number;
  riskLevel: RiskLevel;
  categoryScores: Record<AssessmentCategory, number>;
  responses: AssessmentResponseItem[];
  highestRiskCategory: AssessmentCategory;
  strongestCategory: AssessmentCategory;
}

export function calculateAssessmentScore(
  answers: Record<string, 1 | 2 | 3 | 4 | 5>,
  questions: AssessmentQuestion[] = ASSESSMENT_QUESTIONS
): ComputedAssessmentScore {
  const missing = questions.filter((q) => !answers[q.id]);
  if (missing.length > 0) {
    throw new Error(`Please answer all questions before submitting (${missing.length} remaining).`);
  }

  const responses: AssessmentResponseItem[] = [];
  const buckets: Record<AssessmentCategory, number[]> = {
    workload: [],
    sleep: [],
    control: [],
    recovery: [],
  };

  for (const question of questions) {
    const val = answers[question.id];
    const risk = normalizeQuestionRisk(val, question.polarity);
    responses.push({
      questionId: question.id,
      category: question.category,
      responseValue: val,
      calculatedRisk: risk,
    });
    buckets[question.category].push(risk);
  }

  const categoryScores: Record<AssessmentCategory, number> = {
    workload: 0,
    sleep: 0,
    control: 0,
    recovery: 0,
  };

  for (const category of CATEGORY_ORDER) {
    const list = buckets[category];
    const avg = list.length ? list.reduce((sum, n) => sum + n, 0) / list.length : 0;
    categoryScores[category] = Math.round(avg);
  }

  const overallScore = Math.round(
    CATEGORY_ORDER.reduce((sum, cat) => sum + categoryScores[cat], 0) / CATEGORY_ORDER.length
  );

  let highestRiskCategory: AssessmentCategory = 'workload';
  let strongestCategory: AssessmentCategory = 'workload';
  for (const category of CATEGORY_ORDER) {
    if (categoryScores[category] > categoryScores[highestRiskCategory]) {
      highestRiskCategory = category;
    }
    if (categoryScores[category] < categoryScores[strongestCategory]) {
      strongestCategory = category;
    }
  }

  return {
    overallScore,
    riskLevel: getRiskLevel(overallScore),
    categoryScores,
    responses,
    highestRiskCategory,
    strongestCategory,
  };
}

export function getScoringDeltaLabel(current: number, previous: number): {
  diff: number;
  direction: 'improved' | 'increased' | 'unchanged';
  label: string;
} {
  const diff = current - previous;
  if (diff < 0) {
    return {
      diff,
      direction: 'improved',
      label: `${Math.abs(diff)} pts lower than last week`,
    };
  }
  if (diff > 0) {
    return {
      diff,
      direction: 'increased',
      label: `${diff} pts higher than last week`,
    };
  }
  return {
    diff: 0,
    direction: 'unchanged',
    label: 'Same as last week',
  };
}

export function getScoringExplanation(): string {
  return (
    'Each of the 16 weekly questions is normalized to a 0–100 wellness risk scale. ' +
    'Positively worded questions (such as manageable workload or feeling refreshed) are reverse-scored so higher healthy frequency lowers your score. ' +
    'Negatively worded questions (such as feeling overwhelmed or disturbed sleep) raise your score when more frequent. ' +
    'Each category score is the average of its 4 questions, and your overall indicator is the equal average of Workload, Sleep, Control, and Recovery. ' +
    'Thresholds (0–29 Low, 30–59 Moderate, 60–79 High, 80–100 Very High) are application-defined self-monitoring ranges, not a medical diagnosis.'
  );
}
