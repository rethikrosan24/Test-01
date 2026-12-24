import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../context/ThemeContext';
import { useAssessments } from '../../context/AssessmentContext';
import { RootStackParamList } from '../../navigation/types';
import { AppButton, AppCard, CategoryBadge, ProgressBar } from '../../components';
import { ASSESSMENT_QUESTIONS, CATEGORY_ORDER } from '../../constants/assessment';
import { getScoringExplanation } from '../../utils/scoringUtils';
import { formatReadableDate, calculateWeeklyStreak } from '../../utils/dateUtils';

type RootNav = NativeStackNavigationProp<RootStackParamList>;

export function CheckInHubScreen() {
  const { theme } = useTheme();
  const { assessments, draft, clearDraft } = useAssessments();
  const nav = useNavigation<RootNav>();

  const answeredCount = draft ? Object.keys(draft.answers).length : 0;
  const streak = calculateWeeklyStreak(assessments.map((a) => a.assessmentDate));

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.pageTitle, { color: theme.colors.text }]}>Weekly Check-in</Text>
        <Text style={[styles.pageSub, { color: theme.colors.textSecondary }]}>
          16 calm, practical questions across four wellness dimensions.
        </Text>

        <LinearGradient
          colors={['#6956D8', '#36B8A5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <View style={styles.bannerTop}>
            <View style={styles.statBadge}>
              <Ionicons name="time-outline" size={14} color="#FFFFFF" />
              <Text style={styles.statBadgeText}>~3 minutes</Text>
            </View>
            {streak > 0 ? (
              <View style={styles.statBadge}>
                <Ionicons name="flame" size={14} color="#FFD86B" />
                <Text style={styles.statBadgeText}>{streak}-week streak</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.bannerTitle}>
            {draft ? 'Pick Up Where You Left Off' : 'Check Your Weekly Balance'}
          </Text>
          <Text style={styles.bannerBody}>
            {draft
              ? `You answered ${answeredCount} of ${ASSESSMENT_QUESTIONS.length} questions. Resume anytime.`
              : 'Reflect honestly on the past 7 days to get a clear snapshot and focused boundary actions.'}
          </Text>
          {draft ? (
            <View style={{ marginTop: 12 }}>
              <ProgressBar
                value={(answeredCount / ASSESSMENT_QUESTIONS.length) * 100}
                color="#FFFFFF"
                trackColor="rgba(255,255,255,0.28)"
                height={7}
              />
            </View>
          ) : null}
          <AppButton
            title={draft ? 'Resume Check-in' : 'Start Weekly Check-in'}
            onPress={() => nav.navigate('WeeklyAssessment')}
            variant="secondary"
            icon="play-outline"
            style={{ marginTop: 16 }}
          />
          {draft ? (
            <AppButton
              title="Discard Saved Draft"
              onPress={clearDraft}
              variant="ghost"
              size="sm"
              style={{ marginTop: 4 }}
            />
          ) : null}
        </LinearGradient>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          What We Measure
        </Text>
        <View style={styles.categoryWrap}>
          {CATEGORY_ORDER.map((cat) => (
            <CategoryBadge key={cat} category={cat} size="md" />
          ))}
        </View>

        <AppCard style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.iconWrap, { backgroundColor: theme.colors.primaryLight }]}>
              <Ionicons name="calculator-outline" size={20} color={theme.colors.primary} />
            </View>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
              Transparent Scoring Formula
            </Text>
          </View>
          <Text style={[styles.cardBody, { color: theme.colors.textSecondary }]}>
            {getScoringExplanation()}
          </Text>
        </AppCard>

        {assessments[0] ? (
          <AppCard
            style={styles.card}
            onPress={() =>
              nav.navigate('AssessmentResult', {
                assessment: assessments[0],
                previousAssessment: assessments[1],
              })
            }
          >
            <View style={styles.row}>
              <View style={[styles.iconWrap, { backgroundColor: theme.colors.accentLight }]}>
                <Ionicons name="checkmark-done-outline" size={20} color={theme.colors.accent} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
                  Last Check-in: {assessments[0].overallScore}/100
                </Text>
                <Text style={[styles.cardSub, { color: theme.colors.textSecondary }]}>
                  Completed {formatReadableDate(assessments[0].assessmentDate)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={19} color={theme.colors.textSecondary} />
            </View>
          </AppCard>
        ) : null}

        <AppButton
          title="View Past Assessments"
          onPress={() => nav.navigate('AssessmentHistory')}
          variant="outline"
          icon="time-outline"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 28 },
  pageTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
  pageSub: { fontSize: 14, marginTop: 4, marginBottom: 16 },
  banner: { borderRadius: 24, padding: 20, marginBottom: 20 },
  bannerTop: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  bannerTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '800' },
  bannerBody: { color: 'rgba(255,255,255,0.9)', fontSize: 14, lineHeight: 20, marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  categoryWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  card: { marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardSub: { fontSize: 12, marginTop: 2 },
  cardBody: { fontSize: 13, lineHeight: 20, marginTop: 10 },
});
