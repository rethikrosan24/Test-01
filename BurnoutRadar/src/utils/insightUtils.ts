import { AssessmentCategory, AssessmentRecord, SmartInsight } from '../types';
import { CATEGORY_META, CATEGORY_ORDER } from '../constants/assessment';

/**
 * Generates insights STRICTLY from real stored assessment records.
 * Returns an empty array when there are no assessments.
 */
export function generateSmartInsights(assessments: AssessmentRecord[]): SmartInsight[] {
  if (!assessments.length) return [];

  const sorted = [...assessments].sort((a, b) =>
    a.assessmentDate > b.assessmentDate ? -1 : a.assessmentDate < b.assessmentDate ? 1 : 0
  );
  const latest = sorted[0];
  const previous = sorted[1];
  const insights: SmartInsight[] = [];

  if (previous) {
    const overallDiff = latest.overallScore - previous.overallScore;
    if (overallDiff <= -5) {
      insights.push({
        id: 'overall-improved',
        title: 'Your overall balance improved',
        description: `Your risk indicator moved down by ${Math.abs(overallDiff)} points compared to your previous check-in.`,
        tone: 'positive',
      });
    } else if (overallDiff >= 5) {
      insights.push({
        id: 'overall-up',
        title: 'Strain increased this week',
        description: `Your indicator rose by ${overallDiff} points since your last check-in. Small boundaries can help steady your week.`,
        tone: 'warning',
      });
    } else {
      insights.push({
        id: 'overall-steady',
        title: 'Steady week-to-week trend',
        description: 'Your overall indicator stayed close to your previous assessment.',
        tone: 'neutral',
      });
    }

    let biggestIncrease: { cat: AssessmentCategory; diff: number } | null = null;
    let biggestImprovement: { cat: AssessmentCategory; diff: number } | null = null;

    for (const cat of CATEGORY_ORDER) {
      const diff = latest.categoryScores[cat] - previous.categoryScores[cat];
      if (diff >= 8 && (!biggestIncrease || diff > biggestIncrease.diff)) {
        biggestIncrease = { cat, diff };
      }
      if (diff <= -8 && (!biggestImprovement || diff < biggestImprovement.diff)) {
        biggestImprovement = { cat, diff };
      }
    }

    if (biggestIncrease) {
      const label = CATEGORY_META[biggestIncrease.cat].label;
      insights.push({
        id: `cat-up-${biggestIncrease.cat}`,
        title: `${label} pressure increased`,
        description: `Your ${label.toLowerCase()} risk score rose by ${biggestIncrease.diff} points compared to last week.`,
        tone: 'warning',
        category: biggestIncrease.cat,
      });
    }

    if (biggestImprovement) {
      const label = CATEGORY_META[biggestImprovement.cat].label;
      insights.push({
        id: `cat-down-${biggestImprovement.cat}`,
        title: `${label} improved`,
        description: `Your ${label.toLowerCase()} risk score dropped by ${Math.abs(biggestImprovement.diff)} points since last week.`,
        tone: 'positive',
        category: biggestImprovement.cat,
      });
    }
  }

  const focusCat = latest.highestRiskCategory;
  const focusScore = latest.categoryScores[focusCat];
  const focusLabel = CATEGORY_META[focusCat].label;

  if (focusScore >= 50) {
    insights.push({
      id: `focus-${focusCat}`,
      title: `${focusLabel} needs the most attention`,
      description: `With a score of ${focusScore}/100, prioritizing small ${focusLabel.toLowerCase()} habits will make the biggest difference right now.`,
      tone: 'warning',
      category: focusCat,
    });
  } else {
    const strongLabel = CATEGORY_META[latest.strongestCategory].label;
    insights.push({
      id: `strong-${latest.strongestCategory}`,
      title: `${strongLabel} is your strongest factor`,
      description: `Keep protecting the routines supporting your ${strongLabel.toLowerCase()} (${latest.categoryScores[latest.strongestCategory]}/100 risk).`,
      tone: 'info',
      category: latest.strongestCategory,
    });
  }

  if (sorted.length >= 3) {
    const recent3 = sorted.slice(0, 3);
    const rising =
      recent3[0].overallScore > recent3[1].overallScore &&
      recent3[1].overallScore > recent3[2].overallScore;
    const falling =
      recent3[0].overallScore < recent3[1].overallScore &&
      recent3[1].overallScore < recent3[2].overallScore;
    if (rising) {
      insights.push({
        id: 'pattern-rising',
        title: '3-check-in upward pattern',
        description: 'Your risk indicator has risen across your last three check-ins. Consider reviewing your workload and rest windows.',
        tone: 'warning',
      });
    } else if (falling) {
      insights.push({
        id: 'pattern-falling',
        title: 'Consistent positive momentum',
        description: 'Your risk indicator has improved across your last three check-ins. Nice work protecting your energy!',
        tone: 'positive',
      });
    }
  }

  return insights.slice(0, 4);
}
