import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAssessments } from '../../context/AssessmentContext';
import {
  AppButton,
  AppCard,
  AppHeader,
  CategoryBadge,
  ConfirmationDialog,
  CustomModal,
  EmptyState,
  FactorBarChart,
  WeeklyDeltaChart,
} from '../../components';
import { AssessmentRecord } from '../../types';
import { CATEGORY_META } from '../../constants/assessment';
import { formatReadableDate } from '../../utils/dateUtils';
import { getRiskMeta } from '../../utils/scoringUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'AssessmentHistory'>;

export function AssessmentHistoryScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { assessments, deleteAssessment } = useAssessments();

  const [selected, setSelected] = useState<AssessmentRecord | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AssessmentRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparePair =
    compareIds.length === 2
      ? [
          assessments.find((a) => a.id === compareIds[0]),
          assessments.find((a) => a.id === compareIds[1]),
        ].filter(Boolean) as AssessmentRecord[]
      : [];

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteAssessment(pendingDelete.id);
      setPendingDelete(null);
      if (selected?.id === pendingDelete.id) setSelected(null);
      setCompareIds((prev) => prev.filter((id) => id !== pendingDelete.id));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Assessment History"
        subtitle={`${assessments.length} recorded check-in${assessments.length === 1 ? '' : 's'}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {comparePair.length === 2 ? (
          <AppCard variant="soft" style={styles.compareBanner} padding={14}>
            <Text style={[styles.compareBannerTitle, { color: theme.colors.text }]}>
              2 assessments selected to compare
            </Text>
            <View style={styles.compareActions}>
              <AppButton
                title="Compare"
                onPress={() => setShowCompare(true)}
                size="sm"
                style={styles.flex}
              />
              <AppButton
                title="Clear"
                onPress={() => setCompareIds([])}
                variant="ghost"
                size="sm"
                fullWidth={false}
              />
            </View>
          </AppCard>
        ) : assessments.length >= 2 ? (
          <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
            Tip: Tap “Select” on any two records to compare them side by side.
          </Text>
        ) : null}

        {assessments.length === 0 ? (
          <EmptyState
            icon="time-outline"
            title="No check-ins yet"
            description="Your weekly assessment records will appear here in chronological order."
            actionLabel="Start First Check-in"
            onAction={() => navigation.navigate('WeeklyAssessment')}
          />
        ) : (
          <View style={styles.list}>
            {assessments.map((record) => {
              const rm = getRiskMeta(record.riskLevel);
              const isPicked = compareIds.includes(record.id);
              return (
                <AppCard
                  key={record.id}
                  padding={16}
                  onPress={() => setSelected(record)}
                  style={isPicked ? { borderColor: theme.colors.primary, borderWidth: 1.8 } : undefined}
                >
                  <View style={styles.topRow}>
                    <View>
                      <Text style={[styles.date, { color: theme.colors.text }]}>
                        {formatReadableDate(record.assessmentDate)}
                      </Text>
                      <View
                        style={[
                          styles.statusPill,
                          { backgroundColor: theme.isDark ? rm.bgDark : rm.bgLight },
                        ]}
                      >
                        <Text style={[styles.statusText, { color: rm.color }]}>{rm.label}</Text>
                      </View>
                    </View>
                    <View style={styles.scoreWrap}>
                      <Text style={[styles.scoreNum, { color: rm.color }]}>
                        {record.overallScore}
                      </Text>
                      <Text style={[styles.scoreSub, { color: theme.colors.textSecondary }]}>
                        /100
                      </Text>
                    </View>
                  </View>

                  <View style={styles.factorChips}>
                    {(['workload', 'sleep', 'control', 'recovery'] as const).map((cat) => (
                      <View
                        key={cat}
                        style={[styles.miniScore, { backgroundColor: theme.colors.surfaceAlt }]}
                      >
                        <Text style={[styles.miniLabel, { color: theme.colors.textSecondary }]}>
                          {CATEGORY_META[cat].label.slice(0, 4)}
                        </Text>
                        <Text style={[styles.miniVal, { color: CATEGORY_META[cat].color }]}>
                          {record.categoryScores[cat]}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.footRow}>
                    <CategoryBadge category={record.highestRiskCategory} />
                    <View style={styles.rowActions}>
                      {assessments.length >= 2 ? (
                        <Pressable
                          onPress={() => toggleCompare(record.id)}
                          style={[
                            styles.smallBtn,
                            {
                              backgroundColor: isPicked
                                ? theme.colors.primary
                                : theme.colors.surfaceAlt,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: 11,
                              fontWeight: '700',
                              color: isPicked ? '#FFFFFF' : theme.colors.textSecondary,
                            }}
                          >
                            {isPicked ? 'Selected' : 'Select'}
                          </Text>
                        </Pressable>
                      ) : null}
                      <Pressable
                        onPress={() => setPendingDelete(record)}
                        hitSlop={8}
                        accessibilityLabel="Delete assessment"
                      >
                        <Ionicons name="trash-outline" size={19} color={theme.colors.danger} />
                      </Pressable>
                    </View>
                  </View>
                </AppCard>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Detail Modal */}
      <CustomModal
        visible={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? formatReadableDate(selected.assessmentDate) : ''}
        subtitle={
          selected ? `Overall indicator: ${selected.overallScore}/100` : undefined
        }
      >
        {selected ? (
          <View style={{ gap: 16 }}>
            <FactorBarChart scores={selected.categoryScores} />
            {selected.reflectionNote ? (
              <View style={[styles.noteBox, { backgroundColor: theme.colors.surfaceAlt }]}>
                <Text style={[styles.noteTitle, { color: theme.colors.text }]}>
                  Weekly Reflection
                </Text>
                <Text style={[styles.noteBody, { color: theme.colors.textSecondary }]}>
                  {selected.reflectionNote}
                </Text>
              </View>
            ) : null}
            <AppButton
              title="Open Full Result View"
              onPress={() => {
                const rec = selected;
                setSelected(null);
                navigation.navigate('AssessmentResult', { assessment: rec });
              }}
            />
          </View>
        ) : null}
      </CustomModal>

      {/* Compare Modal */}
      <CustomModal
        visible={showCompare && comparePair.length === 2}
        onClose={() => setShowCompare(false)}
        title="Compare Two Check-ins"
        subtitle={
          comparePair.length === 2
            ? `${formatReadableDate(comparePair[0].assessmentDate)} vs ${formatReadableDate(comparePair[1].assessmentDate)}`
            : ''
        }
      >
        {comparePair.length === 2 ? (
          <WeeklyDeltaChart current={comparePair[0]} previous={comparePair[1]} />
        ) : null}
      </CustomModal>

      <ConfirmationDialog
        visible={Boolean(pendingDelete)}
        title="Delete Assessment?"
        message="This check-in record will be permanently removed from your history and analytics."
        confirmText="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  hint: { fontSize: 12, marginBottom: 12 },
  compareBanner: { marginBottom: 14 },
  compareBannerTitle: { fontSize: 14, fontWeight: '700', marginBottom: 10 },
  compareActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  list: { gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  date: { fontSize: 16, fontWeight: '700' },
  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 5,
  },
  statusText: { fontSize: 11, fontWeight: '700' },
  scoreWrap: { flexDirection: 'row', alignItems: 'baseline' },
  scoreNum: { fontSize: 28, fontWeight: '800' },
  scoreSub: { fontSize: 12, fontWeight: '600', marginLeft: 2 },
  factorChips: { flexDirection: 'row', gap: 8, marginTop: 12 },
  miniScore: { flex: 1, borderRadius: 10, paddingVertical: 7, alignItems: 'center' },
  miniLabel: { fontSize: 10, fontWeight: '600' },
  miniVal: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  footRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  rowActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  smallBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  noteBox: { borderRadius: 14, padding: 12 },
  noteTitle: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  noteBody: { fontSize: 13, lineHeight: 19 },
});
