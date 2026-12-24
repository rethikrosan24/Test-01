import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../context/ThemeContext';
import { useAssessments } from '../../context/AssessmentContext';
import { RootStackParamList } from '../../navigation/types';
import {
  AppButton,
  AppCard,
  AppTextInput,
  CategoryBadge,
  CustomModal,
  ProgressBar,
} from '../../components';
import { WELLNESS_TIPS } from '../../constants/wellness';
import { CATEGORY_META, CATEGORY_ORDER } from '../../constants/assessment';
import { AssessmentCategory } from '../../types';

type RootNav = NativeStackNavigationProp<RootStackParamList>;

export function WellnessScreen() {
  const { theme } = useTheme();
  const { moods, journal, goals, addGoal, incrementGoal, deleteGoal } = useAssessments();
  const nav = useNavigation<RootNav>();

  const tipIndex = new Date().getDate() % WELLNESS_TIPS.length;
  const dailyTip = WELLNESS_TIPS[tipIndex];

  const [goalModal, setGoalModal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCategory, setGoalCategory] = useState<AssessmentCategory>('recovery');
  const [goalTarget, setGoalTarget] = useState(3);

  const handleSaveGoal = async () => {
    if (!goalTitle.trim()) return;
    await addGoal({ title: goalTitle, category: goalCategory, targetPerWeek: goalTarget });
    setGoalTitle('');
    setGoalModal(false);
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.pageTitle, { color: theme.colors.text }]}>Daily Wellness</Text>
        <Text style={[styles.pageSub, { color: theme.colors.textSecondary }]}>
          Gentle tools to recharge between weekly check-ins.
        </Text>

        {/* Daily Tip Card */}
        <LinearGradient
          colors={['#36B8A5', '#6956D8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.tipCard}
        >
          <View style={styles.tipBadge}>
            <Ionicons name="sparkles" size={13} color="#FFFFFF" />
            <Text style={styles.tipBadgeText}>Today • {dailyTip.category}</Text>
          </View>
          <Text style={styles.tipTitle}>{dailyTip.title}</Text>
          <Text style={styles.tipBody}>{dailyTip.body}</Text>
        </LinearGradient>

        {/* Main Wellness Tool Tiles */}
        <View style={styles.grid}>
          {[
            {
              title: 'Mood Check-in',
              sub: moods.length ? `${moods.length} logged` : 'Track how you feel',
              icon: 'happy-outline' as const,
              color: '#35B779',
              onPress: () => nav.navigate('MoodCheckIn'),
            },
            {
              title: 'Energy Tracker',
              sub: moods[0] ? `Latest: ${moods[0].energyLevel}/5` : '1–5 daily scale',
              icon: 'battery-charging-outline' as const,
              color: '#F2A93B',
              onPress: () => nav.navigate('EnergyTracker'),
            },
            {
              title: 'Breathing',
              sub: 'Guided calm cycles',
              icon: 'leaf-outline' as const,
              color: '#36B8A5',
              onPress: () => nav.navigate('BreathingExercise'),
            },
            {
              title: 'Private Journal',
              sub: journal.length ? `${journal.length} entries` : 'Always private',
              icon: 'book-outline' as const,
              color: '#6956D8',
              onPress: () => nav.navigate('Journal'),
            },
          ].map((tile) => (
            <AppCard key={tile.title} style={styles.tile} padding={15} onPress={tile.onPress}>
              <View style={[styles.tileIcon, { backgroundColor: tile.color + '1A' }]}>
                <Ionicons name={tile.icon} size={22} color={tile.color} />
              </View>
              <Text style={[styles.tileTitle, { color: theme.colors.text }]}>{tile.title}</Text>
              <Text style={[styles.tileSub, { color: theme.colors.textSecondary }]}>
                {tile.sub}
              </Text>
            </AppCard>
          ))}
        </View>

        {/* Break reminder shortcut */}
        <AppCard
          style={styles.card}
          variant="soft"
          padding={14}
          onPress={() => nav.navigate('NotificationSettings')}
        >
          <View style={styles.row}>
            <View style={[styles.smallIcon, { backgroundColor: theme.colors.primaryLight }]}>
              <Ionicons name="alarm-outline" size={20} color={theme.colors.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
                Break & Mood Reminders
              </Text>
              <Text style={[styles.cardSub, { color: theme.colors.textSecondary }]}>
                Customize gentle nudges for short resets.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
          </View>
        </AppCard>

        {/* Personal Weekly Wellness Goals */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Weekly Wellness Goals
          </Text>
          <Pressable onPress={() => setGoalModal(true)} hitSlop={8}>
            <Text style={{ color: theme.colors.primary, fontSize: 13, fontWeight: '700' }}>
              + Add Goal
            </Text>
          </Pressable>
        </View>

        {goals.length === 0 ? (
          <AppCard padding={16} style={styles.card}>
            <Text style={[styles.cardSub, { color: theme.colors.textSecondary }]}>
              Set small weekly intentions like “2 screen-free evenings” or “3 midday walks”.
            </Text>
          </AppCard>
        ) : (
          <View style={{ gap: 10, marginBottom: 18 }}>
            {goals.map((g) => {
              const meta = CATEGORY_META[g.category];
              const pct = Math.round((g.completedCount / g.targetPerWeek) * 100);
              return (
                <AppCard key={g.id} padding={14}>
                  <View style={styles.goalTop}>
                    <CategoryBadge category={g.category} />
                    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                      <Pressable
                        onPress={() => incrementGoal(g.id)}
                        style={[styles.plusBtn, { backgroundColor: meta.color + '1A' }]}
                      >
                        <Text style={{ color: meta.color, fontSize: 12, fontWeight: '700' }}>
                          +1 Done
                        </Text>
                      </Pressable>
                      <Pressable onPress={() => deleteGoal(g.id)} hitSlop={6}>
                        <Ionicons name="trash-outline" size={16} color={theme.colors.textSecondary} />
                      </Pressable>
                    </View>
                  </View>
                  <Text style={[styles.goalTitle, { color: theme.colors.text }]}>{g.title}</Text>
                  <ProgressBar
                    value={pct}
                    color={meta.color}
                    height={7}
                    label={`${g.completedCount} of ${g.targetPerWeek} this week`}
                    showPercent
                  />
                </AppCard>
              );
            })}
          </View>
        )}

        {/* Wellness Tips Library */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 10 }]}>
          Wellness Tips Library
        </Text>
        <View style={{ gap: 10 }}>
          {WELLNESS_TIPS.slice(0, 6).map((tip) => (
            <AppCard key={tip.id} padding={14}>
              <View style={styles.tipMetaRow}>
                <Text style={[styles.tipCat, { color: theme.colors.primary }]}>{tip.category}</Text>
                <Text style={[styles.tipTime, { color: theme.colors.textSecondary }]}>
                  {tip.readTime}
                </Text>
              </View>
              <Text style={[styles.cardTitle, { color: theme.colors.text, marginTop: 4 }]}>
                {tip.title}
              </Text>
              <Text style={[styles.cardSub, { color: theme.colors.textSecondary, marginTop: 4 }]}>
                {tip.body}
              </Text>
            </AppCard>
          ))}
        </View>
      </ScrollView>

      <CustomModal
        visible={goalModal}
        onClose={() => setGoalModal(false)}
        title="New Weekly Goal"
        subtitle="Keep it small and realistic"
      >
        <AppTextInput
          label="Goal title"
          placeholder="e.g., Step away for lunch"
          value={goalTitle}
          onChangeText={setGoalTitle}
        />
        <Text style={[styles.modalLbl, { color: theme.colors.text }]}>Category</Text>
        <View style={styles.chipRow}>
          {CATEGORY_ORDER.map((cat) => {
            const active = goalCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setGoalCategory(cat)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? CATEGORY_META[cat].color : theme.colors.surfaceAlt,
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
                  {CATEGORY_META[cat].label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.modalLbl, { color: theme.colors.text }]}>
          Target times per week: {goalTarget}
        </Text>
        <View style={styles.chipRow}>
          {[1, 2, 3, 4, 5, 7].map((n) => (
            <Pressable
              key={n}
              onPress={() => setGoalTarget(n)}
              style={[
                styles.numChip,
                {
                  backgroundColor: goalTarget === n ? theme.colors.primary : theme.colors.surfaceAlt,
                },
              ]}
            >
              <Text
                style={{
                  fontWeight: '700',
                  color: goalTarget === n ? '#FFFFFF' : theme.colors.text,
                }}
              >
                {n}
              </Text>
            </Pressable>
          ))}
        </View>
        <AppButton title="Save Goal" onPress={handleSaveGoal} style={{ marginTop: 14 }} />
      </CustomModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 32 },
  pageTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
  pageSub: { fontSize: 14, marginTop: 3, marginBottom: 16 },
  tipCard: { borderRadius: 22, padding: 18, marginBottom: 16 },
  tipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  tipBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  tipTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  tipBody: { color: 'rgba(255,255,255,0.92)', fontSize: 13, lineHeight: 19, marginTop: 5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  tile: { width: '48.4%', flexGrow: 1 },
  tileIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  tileTitle: { fontSize: 15, fontWeight: '700' },
  tileSub: { fontSize: 12, marginTop: 2 },
  card: { marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  smallIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardSub: { fontSize: 13, lineHeight: 18 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  goalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  goalTitle: { fontSize: 15, fontWeight: '700', marginTop: 8, marginBottom: 8 },
  plusBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  tipMetaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  tipCat: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  tipTime: { fontSize: 11 },
  modalLbl: { fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  numChip: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
