import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAssessments } from '../../context/AssessmentContext';
import { AppButton, AppCard, AppHeader, EmptyState, ProgressBar } from '../../components';
import { formatShortDate } from '../../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'EnergyTracker'>;

const ENERGY_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Very Low',
  2: 'Low',
  3: 'Steady',
  4: 'Good',
  5: 'Energized',
};

export function EnergyTrackerScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { moods, addMoodEntry } = useAssessments();
  const [energy, setEnergy] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [saved, setSaved] = useState(false);

  const avgEnergy = useMemo(() => {
    if (!moods.length) return null;
    const recent = moods.slice(0, 7);
    return (recent.reduce((s, m) => s + m.energyLevel, 0) / recent.length).toFixed(1);
  }, [moods]);

  const handleLog = async () => {
    await addMoodEntry({
      mood: energy >= 4 ? 'happy' : energy === 3 ? 'neutral' : energy === 2 ? 'stressed' : 'exhausted',
      energyLevel: energy,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Energy Tracker"
        subtitle="Check your daily battery level"
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <AppCard style={styles.card}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Rate your energy right now
          </Text>
          <Text style={[styles.bigState, { color: theme.colors.primary }]}>
            {energy}/5 — {ENERGY_LABELS[energy]}
          </Text>
          <View style={styles.scaleRow}>
            {([1, 2, 3, 4, 5] as const).map((lvl) => {
              const active = energy === lvl;
              return (
                <Pressable
                  key={lvl}
                  onPress={() => setEnergy(lvl)}
                  style={[
                    styles.scaleBtn,
                    {
                      backgroundColor: active ? theme.colors.accent : theme.colors.surfaceAlt,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '800',
                      color: active ? '#FFFFFF' : theme.colors.text,
                    }}
                  >
                    {lvl}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <AppButton
            title={saved ? 'Logged!' : 'Log Energy Level'}
            onPress={handleLog}
            variant="teal"
            icon={saved ? 'checkmark-circle-outline' : 'battery-charging-outline'}
          />
        </AppCard>

        {avgEnergy ? (
          <AppCard variant="soft" style={styles.card}>
            <Text style={[styles.avgLbl, { color: theme.colors.textSecondary }]}>
              Recent 7-Entry Average
            </Text>
            <Text style={[styles.avgVal, { color: theme.colors.accent }]}>{avgEnergy} / 5.0</Text>
            <ProgressBar
              value={(Number(avgEnergy) / 5) * 100}
              color={theme.colors.accent}
              height={8}
            />
          </AppCard>
        ) : null}

        <Text style={[styles.listTitle, { color: theme.colors.text }]}>Energy History</Text>
        {moods.length === 0 ? (
          <EmptyState
            icon="battery-half-outline"
            title="No energy logs yet"
            description="Log your energy once a day to spot your natural highs and dips."
          />
        ) : (
          <AppCard style={styles.card}>
            <View style={{ gap: 12 }}>
              {moods.slice(0, 10).map((entry) => (
                <View key={entry.id} style={styles.barRow}>
                  <Text style={[styles.dateLbl, { color: theme.colors.textSecondary }]}>
                    {formatShortDate(entry.entryDate)}
                  </Text>
                  <View style={styles.flex}>
                    <ProgressBar
                      value={(entry.energyLevel / 5) * 100}
                      color={
                        entry.energyLevel >= 4
                          ? theme.colors.success
                          : entry.energyLevel === 3
                            ? theme.colors.warning
                            : theme.colors.danger
                      }
                      height={10}
                    />
                  </View>
                  <Text style={[styles.valLbl, { color: theme.colors.text }]}>
                    {entry.energyLevel}/5
                  </Text>
                </View>
              ))}
            </View>
          </AppCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  card: { marginBottom: 16 },
  title: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  bigState: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginVertical: 10 },
  scaleRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  scaleBtn: { flex: 1, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avgLbl: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  avgVal: { fontSize: 26, fontWeight: '800', marginVertical: 6 },
  listTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateLbl: { width: 52, fontSize: 12, fontWeight: '600' },
  valLbl: { width: 32, textAlign: 'right', fontSize: 12, fontWeight: '700' },
});
