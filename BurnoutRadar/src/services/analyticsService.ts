import { AssessmentCategory, AssessmentRecord, RecommendationItem, MonthlyReportSummary } from '../types';
import { CATEGORY_META, CATEGORY_ORDER } from '../constants/assessment';
import { MONTH_NAMES, MONTH_SHORT, parseLocalDate } from '../utils/dateUtils';

export interface MonthlyBucket {
  monthIndex: number;
  label: string;
  fullLabel: string;
  averageScore: number | null;
  count: number;
}

export const analyticsService = {
  filterByYearAndMonth(
    assessments: AssessmentRecord[],
    year: number,
    monthIndex: number | null
  ): AssessmentRecord[] {
    return assessments.filter((a) => {
      const d = parseLocalDate(a.assessmentDate);
      if (d.getFullYear() !== year) return false;
      if (monthIndex !== null && d.getMonth() !== monthIndex) return false;
      return true;
    });
  },

  getAvailableYears(assessments: AssessmentRecord[]): number[] {
    const currentYear = new Date().getFullYear();
    const set = new Set<number>([currentYear]);
    for (const a of assessments) {
      set.add(parseLocalDate(a.assessmentDate).getFullYear());
    }
    return Array.from(set).sort((a, b) => b - a);
  },

  getMonthlyBuckets(assessments: AssessmentRecord[], year: number): MonthlyBucket[] {
    const buckets: number[][] = Array.from({ length: 12 }, () => []);
    for (const a of assessments) {
      const d = parseLocalDate(a.assessmentDate);
      if (d.getFullYear() === year) {
        buckets[d.getMonth()].push(a.overallScore);
      }
    }
    return buckets.map((scores, idx) => ({
      monthIndex: idx,
      label: MONTH_SHORT[idx],
      fullLabel: MONTH_NAMES[idx],
      count: scores.length,
      averageScore: scores.length
        ? Math.round(scores.reduce((s, n) => s + n, 0) / scores.length)
        : null,
    }));
  },

  getCategoryAverages(assessments: AssessmentRecord[]): Record<AssessmentCategory, number> | null {
    if (!assessments.length) return null;
    const result: Record<AssessmentCategory, number> = {
      workload: 0,
      sleep: 0,
      control: 0,
      recovery: 0,
    };
    for (const cat of CATEGORY_ORDER) {
      const avg =
        assessments.reduce((sum, a) => sum + a.categoryScores[cat], 0) / assessments.length;
      result[cat] = Math.round(avg);
    }
    return result;
  },

  buildMonthlyReport(
    assessments: AssessmentRecord[],
    recommendations: RecommendationItem[],
    year: number,
    monthIndex: number | null
  ): MonthlyReportSummary {
    const filtered = this.filterByYearAndMonth(assessments, year, monthIndex).sort((a, b) =>
      a.assessmentDate > b.assessmentDate ? 1 : -1
    );

    const periodLabel =
      monthIndex === null ? `Full Year ${year}` : `${MONTH_NAMES[monthIndex]} ${year}`;

    const categoryAverages = this.getCategoryAverages(filtered);
    const averageScore = filtered.length
      ? Math.round(filtered.reduce((sum, a) => sum + a.overallScore, 0) / filtered.length)
      : null;

    let highestRiskCategory: AssessmentCategory | null = null;
    let lowestRiskCategory: AssessmentCategory | null = null;

    if (categoryAverages) {
      highestRiskCategory = 'workload';
      lowestRiskCategory = 'workload';
      for (const cat of CATEGORY_ORDER) {
        if (categoryAverages[cat] > categoryAverages[highestRiskCategory]) {
          highestRiskCategory = cat;
        }
        if (categoryAverages[cat] < categoryAverages[lowestRiskCategory]) {
          lowestRiskCategory = cat;
        }
      }
    }

    const completedActionsCount = recommendations.filter((r) => {
      if (!r.completed) return false;
      const d = parseLocalDate(r.completedAt || r.createdAt);
      if (d.getFullYear() !== year) return false;
      if (monthIndex !== null && d.getMonth() !== monthIndex) return false;
      return true;
    }).length;

    const observations: string[] = [];
    if (filtered.length === 0) {
      observations.push('No weekly assessments were recorded during this period.');
    } else {
      observations.push(
        `You completed ${filtered.length} weekly check-in${filtered.length > 1 ? 's' : ''} during ${periodLabel} with an average wellness risk indicator of ${averageScore}/100.`
      );
      if (highestRiskCategory && categoryAverages) {
        observations.push(
          `${CATEGORY_META[highestRiskCategory].label} showed the highest average risk (${categoryAverages[highestRiskCategory]}/100), making it a helpful focus area.`
        );
      }
      if (lowestRiskCategory && categoryAverages && lowestRiskCategory !== highestRiskCategory) {
        observations.push(
          `${CATEGORY_META[lowestRiskCategory].label} was your most resilient factor (${categoryAverages[lowestRiskCategory]}/100).`
        );
      }
      if (filtered.length >= 2) {
        const diff = filtered[filtered.length - 1].overallScore - filtered[0].overallScore;
        if (diff <= -4) {
          observations.push(
            `Across this period, your indicator improved by ${Math.abs(diff)} points from first to latest check-in.`
          );
        } else if (diff >= 4) {
          observations.push(
            `Across this period, your indicator rose by ${diff} points from first to latest check-in.`
          );
        } else {
          observations.push('Your weekly indicators stayed relatively consistent across this period.');
        }
      }
    }

    if (completedActionsCount > 0) {
      observations.push(
        `You completed ${completedActionsCount} boundary-setting action${completedActionsCount > 1 ? 's' : ''} during this period.`
      );
    }

    return {
      periodLabel,
      year,
      monthIndex,
      totalAssessments: filtered.length,
      averageScore,
      highestRiskCategory,
      lowestRiskCategory,
      categoryAverages,
      completedActionsCount,
      totalActionsCount: recommendations.length,
      assessments: filtered,
      observations,
      generatedAt: new Date().toISOString(),
    };
  },
};
