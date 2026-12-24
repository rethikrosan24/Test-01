import { AssessmentRecord, RecommendationTemplate } from '../types';
import { RECOMMENDATION_TEMPLATES } from '../constants/recommendations';
import { CATEGORY_ORDER } from '../constants/assessment';

/**
 * Selects up to 3 focused boundary-setting actions tailored to the user's highest-risk categories.
 */
export function selectPriorityTemplates(assessment: AssessmentRecord): RecommendationTemplate[] {
  const ranked = [...CATEGORY_ORDER].sort(
    (a, b) => assessment.categoryScores[b] - assessment.categoryScores[a]
  );
  const primary = ranked[0];
  const secondary = ranked[1];

  const primaryPool = RECOMMENDATION_TEMPLATES.filter((t) => t.category === primary);
  const secondaryPool = RECOMMENDATION_TEMPLATES.filter((t) => t.category === secondary);

  return [...primaryPool.slice(0, 2), ...secondaryPool.slice(0, 1)];
}
