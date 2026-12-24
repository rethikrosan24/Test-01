import React, { useEffect, useRef } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import {
  AppButton,
  AppCard,
  AppHeader,
  CategoryBadge,
  FactorBarChart,
  RiskIndicator,
} from '../../components';
import { CATEGORY_META, WELLNESS_DISCLAIMER } from '../../constants/assessment';
import { RECOMMENDATION_TEMPLATES } from '../../constants/recommendations';
import {
  getRiskMeta,
  getScoringDeltaLabel,
  getScoringExplanation,
} from '../../utils/scoringUtils';
import { formatReadableDate } from '../../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'AssessmentResult'>;

export function AssessmentResultScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const { assessment, previousAssessment } = route.params;
  const riskMeta = getRiskMeta(assessment.riskLevel);
  const focusMeta = CATEGORY_META[assessment.highestRiskCategory];
  const strongMeta = CATEGORY_META[assessment.strongestCategory];
  const topTip = RECOMMENDATION_TEMPLATES.find(
    (t) => t.category === assessment.highestRiskCategory
  );
  const delta = previousAssessment
    ? getScoringDeltaLabel(assessment.overallScore, previousAssessment.overallScore)
    : null;

  const celebrateScale = useRef(new Animated.Value(0.85)).current;
  const celebrateOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(celebrateScale, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(celebrateOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [celebrateScale, celebrateOpacity]);

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Assessment Results"
        subtitle={formatReadableDate(assessment.assessmentDate)}
        onBack={() => navigation.navigate('MainTabs')}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{ opacity: celebrateOpacity, transform: [{ scale: celebrateScale }] }}
        >
          <AppCard style={styles.heroCard} padding={22}>
            <View style={[styles.donePill, { backgroundColor: theme.colors.accentLight }]}>
              <Ionicons name="sparkles" size={14} color={theme.colors.accent} />
              <Text style={[styles.donePillText, { color: theme.colors.accent }]}>
                Check-in Complete
              </Text>
            </View>

            <RiskIndicator score={assessment.overallScore} size={162} strokeWidth={14} />

            <Text style={[styles.headline, { color: theme.colors.text }]}>
              Your current wellness indicator is {assessment.overallScore}/100.
            </Text>
            <View
              style={[
                styles.catPill,
                { backgroundColor: theme.isDark ? riskMeta.bgDark : riskMeta.bgLight },
              ]}
            >
              <Text style={[styles.catPillText, { color: riskMeta.color }]}>
                {riskMeta.label} ({riskMeta.range})
              </Text>
            </View>
            <Text style={[styles.supportMsg, { color: theme.colors.textSecondary }]}>
              {riskMeta.description}
            </Text>

            {delta ? (
              <View style={[styles.deltaBox, { backgroundColor: theme.colors.surfaceAlt }]}>
                <Ionicons
                  name={
                    delta.direction === 'improved'
                      ? 'trending-down'
                      : delta.direction === 'increased'
                        ? 'trending-up'
                        : 'remove'
                  }
                  size={17}
                  color={
                    delta.direction === 'improved'
                      ? theme.colors.success
                      : delta.direction === 'increased'
                        ? theme.colors.danger
                        : theme.colors.textSecondary
                  }
                />
                <Text style={[styles.deltaText, { color: theme.colors.text }]}>
                  {delta.label}
                </Text>
              </View>
            ) : null}
          </AppCard>
        </Animated.View>

        {/* Factor breakdown */}
        <AppCard style={styles.card}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
            Four-Factor Breakdown
          </Text>
          <Text style={[styles.cardSub, { color: theme.colors.textSecondary, marginBottom: 14 }]}>
            Lower scores indicate healthier balance; higher scores signal areas to support.
          </Text>
          <FactorBarChart scores={assessment.categoryScores} />
        </AppCard>

        {/* Strongest & Focus factor */}
        <View style={styles.twoCol}>
          <AppCard style={styles.flex} padding={14}>
            <Text style={[styles.miniHead, { color: theme.colors.success }]}>Strongest Factor</Text>
            <View style={{ marginTop: 8 }}>
              <CategoryBadge category={assessment.strongestCategory} />
            </View>
            <Text style={[styles.bigNum, { color: strongMeta.color }]}>
              {assessment.categoryScores[assessment.strongestCategory]}/100
            </Text>
          </AppCard>
          <AppCard style={styles.flex} padding={14}>
            <Text style={[styles.miniHead, { color: theme.colors.warning }]}>Needs Attention</Text>
            <View style={{ marginTop: 8 }}>
              <CategoryBadge category={assessment.highestRiskCategory} />
            </View>
            <Text style={[styles.bigNum, { color: focusMeta.color }]}>
              {assessment.categoryScores[assessment.highestRiskCategory]}/100
            </Text>
          </AppCard>
        </View>

        {/* Action prompt */}
        {topTip ? (
          <AppCard style={styles.card} variant="soft">
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
              Suggested Focus: {focusMeta.label}
            </Text>
            <Text style={[styles.tipTitle, { color: theme.colors.primary }]}>{topTip.title}</Text>
            <Text style={[styles.cardSub, { color: theme.colors.textSecondary }]}>
              {topTip.description}
            </Text>
          </AppCard>
        ) : null}

        <AppCard style={styles.card}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
            How This Was Calculated
          </Text>
          <Text style={[styles.cardSub, { color: theme.colors.textSecondary, marginTop: 6 }]}>
            {getScoringExplanation()}
          </Text>
        </AppCard>

        <View style={[styles.supportBanner, { backgroundColor: theme.colors.primaryLight }]}>
          <Ionicons name="heart-outline" size={20} color={theme.colors.primary} />
          <Text style={[styles.supportBannerText, { color: theme.colors.primary }]}>
            “Small changes can make a meaningful difference. Take one step at a time.”
          </Text>
        </View>

        <View style={styles.btns}>
          <AppButton
            title="View Recommendations"
            onPress={() => navigation.navigate('Recommendations')}
            icon="flag-outline"
          />
          <AppButton
            title="View Detailed History"
            onPress={() => navigation.navigate('AssessmentHistory')}
            variant="outline"
            icon="time-outline"
          />
          <AppButton
            title="Return to Dashboard"
            onPress={() => navigation.navigate('MainTabs')}
            variant="secondary"
            icon="home-outline"
          />
        </View>

        <Text style={[styles.disclaimer, { color: theme.colors.textSecondary }]}>
          {WELLNESS_DISCLAIMER}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  heroCard: { alignItems: 'center', marginBottom: 14 },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 14,
  },
  donePillText: { fontSize: 12, fontWeight: '700' },
  headline: { fontSize: 19, fontWeight: '700', textAlign: 'center', marginTop: 14 },
  catPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, marginTop: 8 },
  catPillText: { fontSize: 12, fontWeight: '700' },
  supportMsg: { fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 8 },
  deltaBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  deltaText: { fontSize: 12, fontWeight: '600' },
  card: { marginBottom: 14 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSub: { fontSize: 13, lineHeight: 19, marginTop: 2 },
  twoCol: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  miniHead: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  bigNum: { fontSize: 22, fontWeight: '800', marginTop: 10 },
  tipTitle: { fontSize: 15, fontWeight: '700', marginTop: 8, marginBottom: 3 },
  supportBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
  },
  supportBannerText: { flex: 1, fontSize: 13, fontWeight: '600', lineHeight: 19 },
  btns: { gap: 10 },
  disclaimer: { fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 18 },
});
