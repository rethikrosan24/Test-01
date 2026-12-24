import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAssessments } from '../../context/AssessmentContext';
import { AppButton, AppCard, AppHeader, AppTextInput, EmptyState } from '../../components';
import { MOOD_OPTIONS } from '../../constants/wellness';
import { MoodType } from '../../types';
import { formatReadableDate } from '../../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'MoodCheckIn'>;

export function MoodCheckInScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { moods, addMoodEntry, deleteMoodEntry } = useAssessments();

  const [selectedMood, setSelectedMood] = useState<MoodType>('happy');
  const [energyLevel, setEnergyLevel] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [note, setNote] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      await addMoodEntry({ mood: selectedMood, energyLevel, notes: note });
      setNote('');
      setSavedMsg('Mood check-in saved!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Daily Mood Check-in"
        subtitle="Notice how your days feel"
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <AppCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            How are you feeling today?
          </Text>
          <View style={styles.moodGrid}>
            {MOOD_OPTIONS.map((opt) => {
              const active = selectedMood === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => setSelectedMood(opt.key)}
                  style={[
                    styles.moodBtn,
                    {
                      backgroundColor: active ? opt.color + '20' : theme.colors.inputBg,
                      borderColor: active ? opt.color : theme.colors.border,
                    },
                  ]}
                >
                  <Ionicons name={opt.icon as keyof typeof Ionicons.glyphMap} size={24} color={opt.color} />
                  <Text
                    style={[
                      styles.moodLabel,
                      { color: active ? opt.color : theme.colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 14 }]}>
            Energy Level (1–5)
          </Text>
          <View style={styles.energyRow}>
            {([1, 2, 3, 4, 5] as const).map((level) => {
              const active = energyLevel === level;
              return (
                <Pressable
                  key={level}
                  onPress={() => setEnergyLevel(level)}
                  style={[
                    styles.energyBtn,
                    {
                      backgroundColor: active ? theme.colors.primary : theme.colors.surfaceAlt,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? '#FFFFFF' : theme.colors.text,
                      fontWeight: '700',
                      fontSize: 16,
                    }}
                  >
                    {level}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <AppTextInput
            label="Personal note (optional)"
            placeholder="What shaped your mood today?"
            multiline
            value={note}
            onChangeText={setNote}
            containerStyle={{ marginTop: 14 }}
          />

          {savedMsg ? (
            <Text style={[styles.saved, { color: theme.colors.success }]}>{savedMsg}</Text>
          ) : null}

          <AppButton title="Save Check-in" onPress={handleSave} loading={saving} />
        </AppCard>

        <Text style={[styles.listTitle, { color: theme.colors.text }]}>Recent Entries</Text>
        {moods.length === 0 ? (
          <EmptyState
            icon="happy-outline"
            title="No mood logs yet"
            description="Daily mood check-ins help you notice small shifts in energy across the week."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {moods.slice(0, 14).map((m) => {
              const opt = MOOD_OPTIONS.find((o) => o.key === m.mood) || MOOD_OPTIONS[2];
              return (
                <AppCard key={m.id} padding={14}>
                  <View style={styles.historyRow}>
                    <View style={[styles.histIcon, { backgroundColor: opt.color + '1D' }]}>
                      <Ionicons
                        name={opt.icon as keyof typeof Ionicons.glyphMap}
                        size={21}
                        color={opt.color}
                      />
                    </View>
                    <View style={styles.flex}>
                      <Text style={[styles.histTitle, { color: theme.colors.text }]}>
                        {opt.label} • Energy {m.energyLevel}/5
                      </Text>
                      <Text style={[styles.histDate, { color: theme.colors.textSecondary }]}>
                        {formatReadableDate(m.entryDate)}
                      </Text>
                      {m.notes ? (
                        <Text style={[styles.histNote, { color: theme.colors.textSecondary }]}>
                          {m.notes}
                        </Text>
                      ) : null}
                    </View>
                    <Pressable onPress={() => deleteMoodEntry(m.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={17} color={theme.colors.textSecondary} />
                    </Pressable>
                  </View>
                </AppCard>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  card: { marginBottom: 18 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moodBtn: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 4,
  },
  moodLabel: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  energyRow: { flexDirection: 'row', gap: 8 },
  energyBtn: { flex: 1, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  saved: { fontSize: 13, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
  listTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  historyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  histIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  histTitle: { fontSize: 14, fontWeight: '700' },
  histDate: { fontSize: 12, marginTop: 1 },
  histNote: { fontSize: 13, marginTop: 4, lineHeight: 18 },
});
