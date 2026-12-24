import React, { useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useAssessments } from '../../context/AssessmentContext';
import { MainTabParamList, RootStackParamList } from '../../navigation/types';
import {
  AppButton,
  AppCard,
  ProgressBar,
  RiskIndicator,
} from '../../components';
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  WELLNESS_DISCLAIMER,
} from '../../constants/assessment';
import {
  calculateWeeklyStreak,
  formatGreeting,
  formatReadableDate,
  formatTodayBanner,
  getNextCheckInDate,
  hasAssessmentThisWeek,
} from '../../utils/dateUtils';
import { getRiskMeta, getScoringDeltaLabel } from '../../utils/scoringUtils';
import { generateSmartInsights } from '../../utils/insightUtils';

type RootNav = NativeStackNavigationProp<RootStackParamList>;
type TabNav = BottomTabNavigationProp<MainTabParamList>;

export function DashboardScreen() {
  const { theme } = useTheme();
  const { user, settings } = useAuth();
  const { assessments, recommendations, draft, refreshing, refreshAll } = useAssessments();
  const rootNav = useNavigation<RootNav>();
  const tabNav = useNavigation<TabNav>();

  const latest = assessments[0] ?? null;
  const previous = assessments[1] ?? null;
  const checkedInThisWeek = useMemo(
    () => hasAssessmentThisWeek(assessments.map((a) => a.assessmentDate)),
    [assessments]
  );
  const streak = useMemo(
    () => calculateWeeklyStreak(assessments.map((a) => a.assessmentDate)),
    [assessments]
  );
  const nextCheckIn = useMemo(
    () => getNextCheckInDate(settings?.checkinDay || user?.preferredCheckInDay || 'Sunday'),
    [settings?.checkinDay, user?.preferredCheckInDay]
  );
  const insights = useMemo(() => generateSmartInsights(assessments), [assessments]);
  const activeRecs = useMemo(
    () => recommendations.filter((r) => !r.completed).slice(0, 2),
    [recommendations]
  );

  const delta =
    latest && previous ? getScoringDeltaLabel(latest.overallScore, previous.overallScore) : null;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshAll}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* A. Personalized Greeting */}
        <View style={styles.greetingRow}>
          <View style={styles.flex}>
            <Text style={[styles.dateText, { color: theme.colors.textSecondary }]}>
              {formatTodayBanner()}
            </Text>
            <Text style={[styles.greeting, { color: theme.colors.text }]}>
              {formatGreeting(user?.fullName)}
            </Text>
            <Text style={[styles.questionSub, { color: theme.colors.textSecondary }]}>
              How are you feeling this week?
            </Text>
          </View>
          <Pressable
            onPress={() => rootNav.navigate('Settings')}
            style={[
              styles.avatarBtn,
              {
                backgroundColor: theme.colors.primaryLight,
                borderColor: theme.colors.primary + '30',
              },
            ]}
            accessibilityLabel="Open settings"
          >
            <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
              {(user?.fullName || 'U').charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* B. Burnout Risk Overview */}
        {latest ? (
          <AppCard style={styles.overviewCard} padding={18}>
            <View style={styles.overviewTop}>
              <View style={styles.overviewInfo}>
                <View style={styles.badgeRow}>
                  <View
                    style={[
                      styles.riskTag,
                      {
                        backgroundColor: theme.isDark
                          ? getRiskMeta(latest.riskLevel).bgDark
                          : getRiskMeta(latest.riskLevel).bgLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.riskTagText,
                        { color: getRiskMeta(latest.riskLevel).color },
                      ]}
                    >
                      {getRiskMeta(latest.riskLevel).label}
                    </Text>
                  </View>
                  {streak > 0 ? (
                    <View
                      style={[styles.streakPill, { backgroundColor: theme.colors.accentLight }]}
                    >
                      <Ionicons name="flame" size={12} color={theme.colors.accent} />
                      <Text style={[styles.streakText, { color: theme.colors.accent }]}>
                        {streak}w streak
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text style={[styles.overviewTitle, { color: theme.colors.text }]}>
                  Wellness Risk Indicator
                </Text>
                <Text style={[styles.overviewMeta, { color: theme.colors.textSecondary }]}>
                  Last check-in: {formatReadableDate(latest.assessmentDate)}
                </Text>
                {delta ? (
                  <View style={styles.deltaRow}>
                    <Ionicons
                      name={
                        delta.direction === 'improved'
                          ? 'trending-down'
                          : delta.direction === 'increased'
                            ? 'trending-up'
                            : 'remove'
                      }
                      size={16}
                      color={
                        delta.direction === 'improved'
                          ? theme.colors.success
                          : delta.direction === 'increased'
                            ? theme.colors.danger
                            : theme.colors.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.deltaText,
                        {
                          color:
                            delta.direction === 'improved'
                              ? theme.colors.success
                              : delta.direction === 'increased'
                                ? theme.colors.danger
                                : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {delta.label}
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.overviewMeta, { color: theme.colors.textSecondary, marginTop: 6 }]}>
                    Complete next week’s check-in to unlock week-over-week trends.
                  </Text>
                )}
              </View>
              <RiskIndicator score={latest.overallScore} size={118} strokeWidth={11} />
            </View>
            <View style={styles.overviewActions}>
              <AppButton
                title="View Details"
                onPress={() =>
                  rootNav.navigate('AssessmentResult', {
                    assessment: latest,
                    previousAssessment: previous ?? undefined,
                  })
                }
                variant="secondary"
                size="sm"
                style={styles.flex}
              />
              <AppButton
                title="New Check-in"
                onPress={() => rootNav.navigate('WeeklyAssessment')}
                size="sm"
                style={styles.flex}
              />
            </View>
          </AppCard>
        ) : (
          <LinearGradient
            colors={['#6956D8', '#8371EB', '#36B8A5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBanner}
          >
            <View style={styles.heroBadge}>
              <Ionicons name="sparkles" size={14} color="#FFFFFF" />
              <Text style={styles.heroBadgeText}>First Check-in Ready</Text>
            </View>
            <Text style={styles.heroTitle}>Meet Your Energy Radar</Text>
            <Text style={styles.heroSub}>
              Take your first 3-minute check-in to see where your workload, sleep, control, and
              recovery stand this week.
            </Text>
            <Pressable
              onPress={() => rootNav.navigate('WeeklyAssessment')}
              style={styles.heroCta}
            >
              <Ionicons name="play-circle" size={19} color="#6956D8" />
              <Text style={styles.heroCtaText}>
                {draft ? 'Resume Weekly Check-in' : 'Start Weekly Check-in'}
              </Text>
            </Pressable>
          </LinearGradient>
        )}

        {/* D. Weekly Check-in Status */}
        <AppCard style={styles.sectionCard} variant="soft" padding={14}>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusIcon,
                {
                  backgroundColor: checkedInThisWeek
                    ? theme.colors.successBg
                    : theme.colors.primaryLight,
                },
              ]}
            >
              <Ionicons
                name={checkedInThisWeek ? 'checkmark-circle' : 'calendar-outline'}
                size={22}
                color={checkedInThisWeek ? theme.colors.success : theme.colors.primary}
              />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.statusTitle, { color: theme.colors.text }]}>
                {checkedInThisWeek
                  ? 'Weekly check-in completed'
                  : draft
                    ? 'Draft check-in in progress'
                    : 'Weekly check-in pending'}
              </Text>
              <Text style={[styles.statusSub, { color: theme.colors.textSecondary }]}>
                Next check-in: {formatReadableDate(nextCheckIn.toISOString())}
              </Text>
            </View>
            <Pressable
              onPress={() => rootNav.navigate('WeeklyAssessment')}
              style={[styles.miniBtn, { backgroundColor: theme.colors.primary }]}
            >
              <Text style={styles.miniBtnText}>
                {draft ? 'Resume' : checkedInThisWeek ? 'Retake' : 'Start'}
              </Text>
            </Pressable>
          </View>
        </AppCard>

        {/* F. Quick Actions */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            {
              label: 'Start Check-in',
              icon: 'pulse-outline' as const,
              color: '#6956D8',
              onPress: () => rootNav.navigate('WeeklyAssessment'),
            },
            {
              label: 'View Analytics',
              icon: 'bar-chart-outline' as const,
              color: '#36B8A5',
              onPress: () => tabNav.navigate('AnalyticsTab'),
            },
            {
              label: 'Wellness Tips',
              icon: 'bulb-outline' as const,
              color: '#F2A93B',
              onPress: () => rootNav.navigate('Recommendations'),
            },
            {
              label: 'My Reports',
              icon: 'document-text-outline' as const,
              color: '#5386E4',
              onPress: () => rootNav.navigate('MonthlyReport'),
            },
          ].map((item) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={({ pressed }) => [
                styles.quickTile,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: item.color + '1A' }]}>
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <Text style={[styles.quickLabel, { color: theme.colors.text }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* C. Four Wellness Factors */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 0 }]}>
            Four Wellness Factors
          </Text>
          {assessments.length > 0 ? (
            <Pressable onPress={() => rootNav.navigate('AssessmentHistory')}>
              <Text style={{ color: theme.colors.primary, fontSize: 13, fontWeight: '600' }}>
                History
              </Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.factorGrid}>
          {CATEGORY_ORDER.map((cat) => {
            const meta = CATEGORY_META[cat];
            const score = latest ? latest.categoryScores[cat] : null;
            const prevScore = previous ? previous.categoryScores[cat] : null;
            const diff = score !== null && prevScore !== null ? score - prevScore : null;
            return (
              <AppCard
                key={cat}
                style={styles.factorCard}
                padding={14}
                onPress={() => rootNav.navigate('Recommendations')}
              >
                <View style={styles.factorTop}>
                  <View
                    style={[
                      styles.factorIcon,
                      { backgroundColor: theme.isDark ? meta.bgDark : meta.bgLight },
                    ]}
                  >
                    <Ionicons
                      name={meta.icon as keyof typeof Ionicons.glyphMap}
                      size={18}
                      color={meta.color}
                    />
                  </View>
                  {diff !== null ? (
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color:
                          diff < 0
                            ? theme.colors.success
                            : diff > 0
                              ? theme.colors.danger
                              : theme.colors.textSecondary,
                      }}
                    >
                      {diff < 0 ? `↓${Math.abs(diff)}` : diff > 0 ? `↑${diff}` : '—'}
                    </Text>
                  ) : null}
                </View>
                <Text style={[styles.factorTitle, { color: theme.colors.text }]}>{meta.label}</Text>
                <Text style={[styles.factorPrompt, { color: theme.colors.textSecondary }]} numberOfLines={2}>
                  {meta.prompt}
                </Text>
                <View style={styles.factorScoreRow}>
                  <Text style={[styles.factorScore, { color: meta.color }]}>
                    {score !== null ? `${score}` : '—'}
                  </Text>
                  <Text style={[styles.factorOutOf, { color: theme.colors.textSecondary }]}>
                    {score !== null ? '/100' : 'No data yet'}
                  </Text>
                </View>
                <ProgressBar value={score ?? 0} color={meta.color} height={6} />
              </AppCard>
            );
          })}
        </View>

        {/* E. Wellness Insights (only real data) */}
        {insights.length > 0 ? (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Smart Insights
            </Text>
            <View style={styles.insightList}>
              {insights.map((ins) => {
                const tint =
                  ins.tone === 'positive'
                    ? theme.colors.success
                    : ins.tone === 'warning'
                      ? theme.colors.warning
                      : theme.colors.primary;
                return (
                  <AppCard key={ins.id} padding={14}>
                    <View style={styles.insightRow}>
                      <View style={[styles.insightIcon, { backgroundColor: tint + '1C' }]}>
                        <Ionicons
                          name={
                            ins.tone === 'positive'
                              ? 'trending-down'
                              : ins.tone === 'warning'
                                ? 'alert-circle-outline'
                                : 'sparkles-outline'
                          }
                          size={19}
                          color={tint}
                        />
                      </View>
                      <View style={styles.flex}>
                        <Text style={[styles.insightTitle, { color: theme.colors.text }]}>
                          {ins.title}
                        </Text>
                        <Text style={[styles.insightDesc, { color: theme.colors.textSecondary }]}>
                          {ins.description}
                        </Text>
                      </View>
                    </View>
                  </AppCard>
                );
              })}
            </View>
          </>
        ) : null}

        {/* Active Boundary-Setting Actions preview */}
        {activeRecs.length > 0 ? (
          <>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 0 }]}>
                Suggested Next Steps
              </Text>
              <Pressable onPress={() => rootNav.navigate('Recommendations')}>
                <Text style={{ color: theme.colors.primary, fontSize: 13, fontWeight: '600' }}>
                  See all
                </Text>
              </Pressable>
            </View>
            <View style={{ gap: 10 }}>
              {activeRecs.map((rec) => (
                <AppCard
                  key={rec.id}
                  padding={14}
                  onPress={() => rootNav.navigate('Recommendations')}
                >
                  <View style={styles.insightRow}>
                    <View
                      style={[
                        styles.insightIcon,
                        { backgroundColor: CATEGORY_META[rec.category].color + '1A' },
                      ]}
                    >
                      <Ionicons
                        name="flag-outline"
                        size={18}
                        color={CATEGORY_META[rec.category].color}
                      />
                    </View>
                    <View style={styles.flex}>
                      <Text style={[styles.insightTitle, { color: theme.colors.text }]}>
                        {rec.title}
                      </Text>
                      <Text style={[styles.insightDesc, { color: theme.colors.textSecondary }]}>
                        {rec.description}
                      </Text>
                    </View>
                  </View>
                </AppCard>
              ))}
            </View>
          </>
        ) : null}

        <Text style={[styles.disclaimer, { color: theme.colors.textSecondary }]}>
          {WELLNESS_DISCLAIMER}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 28 },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  dateText: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  greeting: { fontSize: 25, fontWeight: '800', letterSpacing: -0.4, marginTop: 2 },
  questionSub: { fontSize: 14, marginTop: 2 },
  avatarBtn: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  avatarText: { fontSize: 19, fontWeight: '800' },
  overviewCard: { marginBottom: 14 },
  overviewTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  overviewInfo: { flex: 1 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  riskTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  riskTagText: { fontSize: 11, fontWeight: '700' },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  streakText: { fontSize: 11, fontWeight: '700' },
  overviewTitle: { fontSize: 18, fontWeight: '700' },
  overviewMeta: { fontSize: 12, marginTop: 4 },
  deltaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  deltaText: { fontSize: 12, fontWeight: '600' },
  overviewActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  heroBanner: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 14,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  heroBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 14, lineHeight: 20, marginTop: 6 },
  heroCta: {
    marginTop: 16,
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
  },
  heroCtaText: { color: '#6956D8', fontSize: 14, fontWeight: '700' },
  sectionCard: { marginBottom: 18 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  statusTitle: { fontSize: 14, fontWeight: '700' },
  statusSub: { fontSize: 12, marginTop: 2 },
  miniBtn: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 12 },
  miniBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 10, marginTop: 4 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 6 },
  quickTile: {
    width: '48.4%',
    flexGrow: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quickIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 13, fontWeight: '700', flexShrink: 1 },
  factorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  factorCard: { width: '48.4%', flexGrow: 1 },
  factorTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  factorIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  factorTitle: { fontSize: 15, fontWeight: '700' },
  factorPrompt: { fontSize: 11, lineHeight: 15, marginTop: 2, minHeight: 30 },
  factorScoreRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3, marginTop: 8, marginBottom: 6 },
  factorScore: { fontSize: 22, fontWeight: '800' },
  factorOutOf: { fontSize: 12, fontWeight: '500' },
  insightList: { gap: 10, marginBottom: 6 },
  insightRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  insightIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  insightTitle: { fontSize: 14, fontWeight: '700' },
  insightDesc: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  disclaimer: { fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 22 },
});
