import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAssessments } from '../../context/AssessmentContext';
import {
  AppCard,
  AppHeader,
  CategoryBadge,
  EmptyState,
  ProgressBar,
} from '../../components';
import { CATEGORY_META, CATEGORY_ORDER } from '../../constants/assessment';
import { RECOMMENDATION_TEMPLATES } from '../../constants/recommendations';
import { AssessmentCategory } from '../../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Recommendations'>;

export function RecommendationsScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const {
    recommendations,
    assessments,
    toggleRecommendationComplete,
    toggleRecommendationFavorite,
    addRecommendationFromTemplate,
  } = useAssessments();

  const [tab, setTab] = useState<'active' | 'favorites' | 'done' | 'library'>('active');
  const [libraryCat, setLibraryCat] = useState<AssessmentCategory>(
    assessments[0]?.highestRiskCategory ?? 'workload'
  );

  const completedCount = recommendations.filter((r) => r.completed).length;
  const pct = recommendations.length ? Math.round((completedCount / recommendations.length) * 100) : 0;

  const displayed = useMemo(() => {
    if (tab === 'active') return recommendations.filter((r) => !r.completed);
    if (tab === 'favorites') return recommendations.filter((r) => r.isFavorite);
    if (tab === 'done') return recommendations.filter((r) => r.completed);
    return [];
  }, [tab, recommendations]);

  const libraryItems = useMemo(
    () => RECOMMENDATION_TEMPLATES.filter((t) => t.category === libraryCat),
    [libraryCat]
  );

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Boundary Actions"
        subtitle="Small, practical steps tailored to you"
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <AppCard style={styles.progressCard} variant="soft">
          <View style={styles.progTop}>
            <View>
              <Text style={[styles.progTitle, { color: theme.colors.text }]}>
                Action Progress
              </Text>
              <Text style={[styles.progSub, { color: theme.colors.textSecondary }]}>
                {completedCount} of {recommendations.length} actions completed
              </Text>
            </View>
            <Text style={[styles.progPct, { color: theme.colors.primary }]}>{pct}%</Text>
          </View>
          <ProgressBar value={pct} color={theme.colors.accent} height={8} />
        </AppCard>

        {/* Tabs */}
        <View style={styles.tabsRow}>
          {(
            [
              { key: 'active', label: 'Active' },
              { key: 'favorites', label: 'Saved' },
              { key: 'done', label: 'Completed' },
              { key: 'library', label: 'Explore' },
            ] as const
          ).map((t) => {
            const active = tab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTab(t.key)}
                style={[
                  styles.tabPill,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.card,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: active ? '#FFFFFF' : theme.colors.textSecondary,
                  }}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {tab === 'library' ? (
          <>
            <View style={styles.catFilterRow}>
              {CATEGORY_ORDER.map((cat) => {
                const active = libraryCat === cat;
                const meta = CATEGORY_META[cat];
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setLibraryCat(cat)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: active ? meta.color : theme.colors.card,
                        borderColor: active ? meta.color : theme.colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: active ? '#FFFFFF' : theme.colors.text,
                      }}
                    >
                      {meta.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.list}>
              {libraryItems.map((tpl) => {
                const alreadyAdded = recommendations.some(
                  (r) => r.templateId === tpl.id && !r.completed
                );
                return (
                  <AppCard key={tpl.id} padding={16}>
                    <View style={styles.cardTop}>
                      <CategoryBadge category={tpl.category} />
                      <Text style={[styles.cadenceText, { color: theme.colors.textSecondary }]}>
                        {tpl.cadence === 'daily' ? 'Daily' : 'Weekly'} • {tpl.durationLabel}
                      </Text>
                    </View>
                    <Text style={[styles.itemTitle, { color: theme.colors.text }]}>
                      {tpl.title}
                    </Text>
                    <Text style={[styles.itemDesc, { color: theme.colors.textSecondary }]}>
                      {tpl.description}
                    </Text>
                    <Pressable
                      disabled={alreadyAdded}
                      onPress={() => addRecommendationFromTemplate(tpl.id)}
                      style={[
                        styles.addBtn,
                        {
                          backgroundColor: alreadyAdded
                            ? theme.colors.successBg
                            : theme.colors.primaryLight,
                        },
                      ]}
                    >
                      <Ionicons
                        name={alreadyAdded ? 'checkmark-circle' : 'add-circle-outline'}
                        size={17}
                        color={alreadyAdded ? theme.colors.success : theme.colors.primary}
                      />
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: '700',
                          color: alreadyAdded ? theme.colors.success : theme.colors.primary,
                        }}
                      >
                        {alreadyAdded ? 'In your plan' : 'Add to my actions'}
                      </Text>
                    </Pressable>
                  </AppCard>
                );
              })}
            </View>
          </>
        ) : displayed.length === 0 ? (
          <EmptyState
            icon={tab === 'favorites' ? 'heart-outline' : 'flag-outline'}
            title={
              tab === 'active'
                ? 'No active actions yet'
                : tab === 'favorites'
                  ? 'No saved favorites'
                  : 'No completed actions yet'
            }
            description={
              tab === 'active'
                ? 'Complete a weekly check-in to get 3 focused suggestions tailored to your highest-need area.'
                : 'Tap the heart or check icon on any action to organize your plan.'
            }
            actionLabel={tab === 'active' ? 'Start Check-in' : 'Explore Ideas'}
            onAction={() =>
              tab === 'active' ? navigation.navigate('WeeklyAssessment') : setTab('library')
            }
          />
        ) : (
          <View style={styles.list}>
            {displayed.map((rec) => (
              <AppCard key={rec.id} padding={16}>
                <View style={styles.cardTop}>
                  <CategoryBadge category={rec.category} />
                  <View style={styles.iconActions}>
                    <Pressable
                      onPress={() => toggleRecommendationFavorite(rec.id)}
                      hitSlop={8}
                      accessibilityLabel="Toggle favorite"
                    >
                      <Ionicons
                        name={rec.isFavorite ? 'heart' : 'heart-outline'}
                        size={21}
                        color={rec.isFavorite ? theme.colors.danger : theme.colors.textSecondary}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => toggleRecommendationComplete(rec.id)}
                      hitSlop={8}
                      accessibilityLabel="Toggle completed"
                    >
                      <Ionicons
                        name={rec.completed ? 'checkmark-circle' : 'ellipse-outline'}
                        size={23}
                        color={rec.completed ? theme.colors.success : theme.colors.primary}
                      />
                    </Pressable>
                  </View>
                </View>
                <Text
                  style={[
                    styles.itemTitle,
                    {
                      color: theme.colors.text,
                      textDecorationLine: rec.completed ? 'line-through' : 'none',
                    },
                  ]}
                >
                  {rec.title}
                </Text>
                <Text style={[styles.itemDesc, { color: theme.colors.textSecondary }]}>
                  {rec.description}
                </Text>
                <Text style={[styles.cadenceFoot, { color: theme.colors.textSecondary }]}>
                  {rec.cadence === 'daily' ? 'Daily habit' : 'Weekly goal'} • {rec.durationLabel}
                </Text>
              </AppCard>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  progressCard: { marginBottom: 14 },
  progTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progTitle: { fontSize: 15, fontWeight: '700' },
  progSub: { fontSize: 12, marginTop: 2 },
  progPct: { fontSize: 22, fontWeight: '800' },
  tabsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tabPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  catFilterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  catChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  list: { gap: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  itemDesc: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  cadenceText: { fontSize: 11, fontWeight: '600' },
  cadenceFoot: { fontSize: 11, fontWeight: '600', marginTop: 10 },
  addBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
});
