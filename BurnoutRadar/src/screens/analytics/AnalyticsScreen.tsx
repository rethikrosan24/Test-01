import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../context/ThemeContext';
import { useAssessments } from '../../context/AssessmentContext';
import { RootStackParamList } from '../../navigation/types';
import {
  AppButton,
  AppCard,
  CategoryDonutChart,
  ChartCard,
  EmptyState,
  FactorBarChart,
  MonthlyBarChart,
  RiskLineChart,
  WeeklyDeltaChart,
} from '../../components';
import { analyticsService } from '../../services/analyticsService';
import { MONTH_NAMES, formatShortDate } from '../../utils/dateUtils';
import { getScoringDeltaLabel } from '../../utils/scoringUtils';

type RootNav = NativeStackNavigationProp<RootStackParamList>;

export function AnalyticsScreen() {
  const { theme } = useTheme();
  const { assessments } = useAssessments();
  const nav = useNavigation<RootNav>();

  const years = useMemo(() => analyticsService.getAvailableYears(assessments), [assessments]);
  const [selectedYear, setSelectedYear] = useState<number>(years[0]);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [rangeMode, setRangeMode] = useState<'all' | '4w' | '12w'>('all');

  const monthlyBuckets = useMemo(
    () => analyticsService.getMonthlyBuckets(assessments, selectedYear),
    [assessments, selectedYear]
  );

  const filteredAssessments = useMemo(() => {
    const byPeriod = analyticsService.filterByYearAndMonth(
      assessments,
      selectedYear,
      selectedMonth
    );
    if (rangeMode === '4w') return byPeriod.slice(0, 4);
    if (rangeMode === '12w') return byPeriod.slice(0, 12);
    return byPeriod;
  }, [assessments, selectedYear, selectedMonth, rangeMode]);

  const categoryAverages = useMemo(
    () => analyticsService.getCategoryAverages(filteredAssessments),
    [filteredAssessments]
  );

  const latest = filteredAssessments[0] ?? null;
  const previous = filteredAssessments[1] ?? null;
  const delta =
    latest && previous ? getScoringDeltaLabel(latest.overallScore, previous.overallScore) : null;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.pageTitle, { color: theme.colors.text }]}>Analytics</Text>
            <Text style={[styles.pageSub, { color: theme.colors.textSecondary }]}>
              Trends built strictly from your saved check-ins
            </Text>
          </View>
          <Pressable
            onPress={() => nav.navigate('MonthlyReport')}
            style={[styles.reportPill, { backgroundColor: theme.colors.primaryLight }]}
          >
            <Ionicons name="document-text-outline" size={16} color={theme.colors.primary} />
            <Text style={[styles.reportPillText, { color: theme.colors.primary }]}>Report</Text>
          </Pressable>
        </View>

        {assessments.length === 0 ? (
          <EmptyState
            icon="bar-chart-outline"
            title="No analytics data yet"
            description="Complete your first weekly check-in to unlock interactive trend charts, factor comparisons, and monthly summaries."
            actionLabel="Start Weekly Check-in"
            onAction={() => nav.navigate('WeeklyAssessment')}
          />
        ) : (
          <>
            {/* Year + range filter */}
            <View style={styles.filterBar}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
                {years.map((yr) => (
                  <Pressable
                    key={yr}
                    onPress={() => setSelectedYear(yr)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor:
                          selectedYear === yr ? theme.colors.primary : theme.colors.card,
                        borderColor:
                          selectedYear === yr ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: selectedYear === yr ? '#FFFFFF' : theme.colors.text,
                      }}
                    >
                      {yr}
                    </Text>
                  </Pressable>
                ))}
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: '4w', label: 'Last 4' },
                    { key: '12w', label: 'Last 12' },
                  ] as const
                ).map((r) => (
                  <Pressable
                    key={r.key}
                    onPress={() => setRangeMode(r.key)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor:
                          rangeMode === r.key ? theme.colors.accent : theme.colors.card,
                        borderColor:
                          rangeMode === r.key ? theme.colors.accent : theme.colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: rangeMode === r.key ? '#FFFFFF' : theme.colors.textSecondary,
                      }}
                    >
                      {r.label}
                    </Text>
                  </Pressable>
                ))}
                {selectedMonth !== null ? (
                  <Pressable
                    onPress={() => setSelectedMonth(null)}
                    style={[styles.filterChip, { backgroundColor: theme.colors.warningBg, borderColor: theme.colors.warning }]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.warning }}>
                      {MONTH_NAMES[selectedMonth]} ✕
                    </Text>
                  </Pressable>
                ) : null}
              </ScrollView>
            </View>

            {/* Weekly Snapshot KPI row */}
            <View style={styles.kpiRow}>
              <AppCard style={styles.flex} padding={14}>
                <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>
                  Latest Score
                </Text>
                <Text style={[styles.kpiVal, { color: theme.colors.primary }]}>
                  {latest ? latest.overallScore : '—'}
                </Text>
                <Text style={[styles.kpiSub, { color: theme.colors.textSecondary }]}>
                  {latest ? formatShortDate(latest.assessmentDate) : 'No records'}
                </Text>
              </AppCard>
              <AppCard style={styles.flex} padding={14}>
                <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>
                  Previous
                </Text>
                <Text style={[styles.kpiVal, { color: theme.colors.text }]}>
                  {previous ? previous.overallScore : '—'}
                </Text>
                <Text style={[styles.kpiSub, { color: theme.colors.textSecondary }]}>
                  {previous ? formatShortDate(previous.assessmentDate) : 'Need 2 check-ins'}
                </Text>
              </AppCard>
              <AppCard style={styles.flex} padding={14}>
                <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>
                  Change
                </Text>
                <Text
                  style={[
                    styles.kpiVal,
                    {
                      color:
                        !delta || delta.direction === 'unchanged'
                          ? theme.colors.textSecondary
                          : delta.direction === 'improved'
                            ? theme.colors.success
                            : theme.colors.danger,
                    },
                  ]}
                >
                  {delta ? `${delta.diff > 0 ? '+' : ''}${delta.diff}` : '—'}
                </Text>
                <Text style={[styles.kpiSub, { color: theme.colors.textSecondary }]}>
                  {delta ? (delta.direction === 'improved' ? 'Lower risk' : delta.direction === 'increased' ? 'Higher risk' : 'Steady') : 'Pending'}
                </Text>
              </AppCard>
            </View>

            {/* Chart 1: Overall Burnout Risk Line Chart */}
            <ChartCard
              title="Overall Burnout Risk Trend"
              subtitle="Tap any point or score chip to inspect"
              style={styles.chartGap}
            >
              {filteredAssessments.length > 0 ? (
                <RiskLineChart assessments={filteredAssessments} />
              ) : (
                <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
                  No assessments in the selected filter.
                </Text>
              )}
            </ChartCard>

            {/* Chart 2: Four-Factor Comparison Bar Chart */}
            {categoryAverages ? (
              <ChartCard
                title="Four-Factor Comparison"
                subtitle="Average risk score per category"
                style={styles.chartGap}
              >
                <FactorBarChart scores={categoryAverages} />
              </ChartCard>
            ) : null}

            {/* Chart 3: Month-wise Trend (Jan–Dec) */}
            <ChartCard
              title={`Monthly Progress (${selectedYear})`}
              subtitle="Tap a month to filter charts above"
              style={styles.chartGap}
            >
              <MonthlyBarChart
                buckets={monthlyBuckets}
                selectedMonth={selectedMonth}
                onSelectMonth={(idx) =>
                  setSelectedMonth((curr) => (curr === idx ? null : idx))
                }
              />
            </ChartCard>

            {/* Chart 4: Category-wise Distribution */}
            {categoryAverages ? (
              <ChartCard
                title="Category-wise Share"
                subtitle="Proportion of your total wellness risk load"
                style={styles.chartGap}
              >
                <CategoryDonutChart scores={categoryAverages} />
              </ChartCard>
            ) : null}

            {/* Chart 5: Weekly Improvement Chart */}
            {latest && previous ? (
              <ChartCard
                title="Weekly Improvement Comparison"
                subtitle="Latest check-in vs previous check-in"
                style={styles.chartGap}
              >
                <WeeklyDeltaChart current={latest} previous={previous} />
              </ChartCard>
            ) : null}

            <View style={styles.bottomBtns}>
              <AppButton
                title="View Assessment History"
                onPress={() => nav.navigate('AssessmentHistory')}
                variant="outline"
                icon="time-outline"
              />
              <AppButton
                title="Generate Monthly Report (PDF)"
                onPress={() => nav.navigate('MonthlyReport')}
                icon="document-text-outline"
              />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 32 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  pageTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
  pageSub: { fontSize: 13, marginTop: 2 },
  reportPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  reportPillText: { fontSize: 13, fontWeight: '700' },
  filterBar: { marginBottom: 14 },
  chipScroll: { gap: 8 },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  kpiLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  kpiVal: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  kpiSub: { fontSize: 11, marginTop: 2 },
  chartGap: { marginBottom: 14 },
  bottomBtns: { gap: 10, marginTop: 4 },
});
