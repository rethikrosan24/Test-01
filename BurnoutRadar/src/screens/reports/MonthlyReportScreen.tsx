import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useAssessments } from '../../context/AssessmentContext';
import {
  AppButton,
  AppCard,
  AppHeader,
  CategoryBadge,
  FactorBarChart,
} from '../../components';
import { analyticsService } from '../../services/analyticsService';
import { reportService } from '../../services/reportService';
import { MONTH_SHORT } from '../../utils/dateUtils';
import { WELLNESS_DISCLAIMER } from '../../constants/assessment';

type Props = NativeStackScreenProps<RootStackParamList, 'MonthlyReport'>;

export function MonthlyReportScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { assessments, recommendations } = useAssessments();

  const years = useMemo(() => analyticsService.getAvailableYears(assessments), [assessments]);
  const [selectedYear, setSelectedYear] = useState<number>(years[0]);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(new Date().getMonth());
  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const summary = useMemo(
    () =>
      analyticsService.buildMonthlyReport(
        assessments,
        recommendations,
        selectedYear,
        selectedMonth
      ),
    [assessments, recommendations, selectedYear, selectedMonth]
  );

  const handleExportPdf = async () => {
    if (!user) return;
    setExporting(true);
    setStatusMsg('');
    try {
      const res = await reportService.exportPdf(summary, user);
      setStatusMsg(res.message);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to generate PDF report.');
    } finally {
      setExporting(false);
    }
  };

  const handleShareSummary = async () => {
    try {
      await reportService.shareTextSummary(summary);
    } catch {
      setStatusMsg('Could not open share menu.');
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Monthly Wellness Report"
        subtitle="Preview & share only when you choose"
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Period Picker */}
        <Text style={[styles.label, { color: theme.colors.text }]}>Select Reporting Period</Text>
        <View style={styles.yearRow}>
          {years.map((yr) => (
            <Pressable
              key={yr}
              onPress={() => setSelectedYear(yr)}
              style={[
                styles.chip,
                {
                  backgroundColor: selectedYear === yr ? theme.colors.primary : theme.colors.card,
                  borderColor: selectedYear === yr ? theme.colors.primary : theme.colors.border,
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
          <Pressable
            onPress={() => setSelectedMonth(null)}
            style={[
              styles.chip,
              {
                backgroundColor: selectedMonth === null ? theme.colors.accent : theme.colors.card,
                borderColor: selectedMonth === null ? theme.colors.accent : theme.colors.border,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '700',
                color: selectedMonth === null ? '#FFFFFF' : theme.colors.text,
              }}
            >
              Full Year
            </Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthRow}>
          {MONTH_SHORT.map((m, idx) => {
            const active = selectedMonth === idx;
            return (
              <Pressable
                key={m}
                onPress={() => setSelectedMonth(idx)}
                style={[
                  styles.monthChip,
                  {
                    backgroundColor: active ? theme.colors.primaryLight : theme.colors.card,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: active ? theme.colors.primary : theme.colors.textSecondary,
                  }}
                >
                  {m}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Report Preview Card */}
        <LinearGradient
          colors={['#6956D8', '#36B8A5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.reportHero}
        >
          <Text style={styles.heroOverline}>REPORT PREVIEW</Text>
          <Text style={styles.heroPeriod}>{summary.periodLabel}</Text>
          <Text style={styles.heroUser}>
            Prepared for {user?.fullName || 'Member'}
          </Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStatCell}>
              <Text style={styles.heroStatVal}>
                {summary.averageScore !== null ? `${summary.averageScore}` : '—'}
              </Text>
              <Text style={styles.heroStatLbl}>Avg Risk</Text>
            </View>
            <View style={styles.heroStatCell}>
              <Text style={styles.heroStatVal}>{summary.totalAssessments}</Text>
              <Text style={styles.heroStatLbl}>Check-ins</Text>
            </View>
            <View style={styles.heroStatCell}>
              <Text style={styles.heroStatVal}>{summary.completedActionsCount}</Text>
              <Text style={styles.heroStatLbl}>Actions Done</Text>
            </View>
          </View>
        </LinearGradient>

        {summary.categoryAverages ? (
          <AppCard style={styles.card}>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
              Four-Factor Summary
            </Text>
            <View style={{ marginTop: 12 }}>
              <FactorBarChart scores={summary.categoryAverages} />
            </View>
            <View style={styles.focusRow}>
              {summary.highestRiskCategory ? (
                <View style={styles.flex}>
                  <Text style={[styles.miniLbl, { color: theme.colors.textSecondary }]}>
                    Highest Risk Area
                  </Text>
                  <CategoryBadge category={summary.highestRiskCategory} />
                </View>
              ) : null}
              {summary.lowestRiskCategory ? (
                <View style={styles.flex}>
                  <Text style={[styles.miniLbl, { color: theme.colors.textSecondary }]}>
                    Lowest Risk Area
                  </Text>
                  <CategoryBadge category={summary.lowestRiskCategory} />
                </View>
              ) : null}
            </View>
          </AppCard>
        ) : null}

        <AppCard style={styles.card}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
            Key Observations
          </Text>
          <View style={{ gap: 8, marginTop: 10 }}>
            {summary.observations.map((obs, i) => (
              <View key={i} style={styles.obsRow}>
                <Ionicons name="checkmark-circle-outline" size={16} color={theme.colors.accent} />
                <Text style={[styles.obsText, { color: theme.colors.textSecondary }]}>{obs}</Text>
              </View>
            ))}
          </View>
        </AppCard>

        {statusMsg ? (
          <View style={[styles.statusBox, { backgroundColor: theme.colors.accentLight }]}>
            <Ionicons name="information-circle-outline" size={18} color={theme.colors.accent} />
            <Text style={[styles.statusText, { color: theme.colors.accent }]}>{statusMsg}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <AppButton
            title="Export as PDF"
            onPress={handleExportPdf}
            loading={exporting}
            icon="download-outline"
          />
          <AppButton
            title="Share Text Summary"
            onPress={handleShareSummary}
            variant="outline"
            icon="share-social-outline"
          />
        </View>

        <View style={[styles.privacyNote, { backgroundColor: theme.colors.surfaceAlt }]}>
          <Ionicons name="lock-closed-outline" size={17} color={theme.colors.primary} />
          <Text style={[styles.privacyText, { color: theme.colors.textSecondary }]}>
            Your privacy comes first: reports are only shared when you explicitly initiate an
            export. Private journal entries are never included. {WELLNESS_DISCLAIMER}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  yearRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  monthRow: { gap: 8, paddingBottom: 14 },
  monthChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  reportHero: { borderRadius: 22, padding: 20, marginBottom: 14 },
  heroOverline: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  heroPeriod: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', marginTop: 4 },
  heroUser: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 2 },
  heroStats: { flexDirection: 'row', gap: 10, marginTop: 18 },
  heroStatCell: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  heroStatVal: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  heroStatLbl: { color: 'rgba(255,255,255,0.88)', fontSize: 11, marginTop: 2 },
  card: { marginBottom: 14 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  focusRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  miniLbl: { fontSize: 11, fontWeight: '600', marginBottom: 6 },
  obsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  obsText: { flex: 1, fontSize: 13, lineHeight: 19 },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  statusText: { flex: 1, fontSize: 13, fontWeight: '600' },
  actions: { gap: 10, marginBottom: 14 },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    padding: 14,
    borderRadius: 14,
  },
  privacyText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
