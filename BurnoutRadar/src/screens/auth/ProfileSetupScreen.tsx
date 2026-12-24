import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { AppButton, AppCard, AppHeader, AppTextInput } from '../../components';
import {
  DAYS_OF_WEEK,
  INDUSTRIES,
  WORKING_HOURS_OPTIONS,
  WORK_ARRANGEMENTS,
} from '../../constants/assessment';
import { WorkArrangement } from '../../types';

export function ProfileSetupScreen({ onComplete }: { onComplete?: () => void }) {
  const { theme } = useTheme();
  const { user, updateProfile, updateSettings } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [jobRole, setJobRole] = useState(user?.jobRole ?? '');
  const [industry, setIndustry] = useState(user?.industry ?? '');
  const [arrangement, setArrangement] = useState<WorkArrangement | undefined>(
    user?.workArrangement
  );
  const [workingHours, setWorkingHours] = useState(user?.typicalWorkingHours ?? '30–40 hrs/week');
  const [checkInDay, setCheckInDay] = useState(user?.preferredCheckInDay ?? 'Sunday');
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    user?.notificationsEnabled ?? true
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        fullName: fullName.trim() || user?.fullName || 'Member',
        jobRole: jobRole.trim() || undefined,
        industry: industry || undefined,
        workArrangement: arrangement,
        typicalWorkingHours: workingHours,
        preferredCheckInDay: checkInDay,
        notificationsEnabled,
        profileCompleted: true,
      });
      await updateSettings({
        notificationsEnabled,
        checkinDay: checkInDay,
      });
      onComplete?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Personalize Your Space"
        subtitle="All extra details are optional"
        rightElement={
          <Pressable onPress={handleSave} hitSlop={8}>
            <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 14 }}>
              Skip
            </Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <AppCard>
          <AppTextInput
            label="Display Name"
            placeholder="Your name"
            leftIcon="person-outline"
            value={fullName}
            onChangeText={setFullName}
          />
          <AppTextInput
            label="Job Role (optional)"
            placeholder="e.g., Software Engineer, Nurse, Analyst"
            leftIcon="briefcase-outline"
            value={jobRole}
            onChangeText={setJobRole}
          />

          <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>
            Working Arrangement (optional)
          </Text>
          <View style={styles.chipRow}>
            {WORK_ARRANGEMENTS.map((opt) => {
              const active = arrangement === opt;
              return (
                <Pressable
                  key={opt}
                  onPress={() => setArrangement(active ? undefined : opt)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? theme.colors.primary
                        : theme.colors.surfaceAlt,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? '#FFFFFF' : theme.colors.text },
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>
            Industry (optional)
          </Text>
          <View style={styles.chipRow}>
            {INDUSTRIES.map((opt) => {
              const active = industry === opt;
              return (
                <Pressable
                  key={opt}
                  onPress={() => setIndustry(active ? '' : opt)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? theme.colors.accent
                        : theme.colors.surfaceAlt,
                      borderColor: active ? theme.colors.accent : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? '#FFFFFF' : theme.colors.text },
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>
            Typical Working Hours (optional)
          </Text>
          <View style={styles.chipRow}>
            {WORKING_HOURS_OPTIONS.map((opt) => {
              const active = workingHours === opt;
              return (
                <Pressable
                  key={opt}
                  onPress={() => setWorkingHours(opt)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? theme.colors.primaryLight
                        : theme.colors.surfaceAlt,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? theme.colors.primary : theme.colors.text },
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>
            Preferred Weekly Check-in Day
          </Text>
          <View style={styles.chipRow}>
            {DAYS_OF_WEEK.map((day) => {
              const active = checkInDay === day;
              return (
                <Pressable
                  key={day}
                  onPress={() => setCheckInDay(day)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? theme.colors.primary
                        : theme.colors.surfaceAlt,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? '#FFFFFF' : theme.colors.text },
                    ]}
                  >
                    {day.slice(0, 3)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.switchRow, { borderTopColor: theme.colors.border }]}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.switchTitle, { color: theme.colors.text }]}>
                Gentle Check-in Reminders
              </Text>
              <Text style={[styles.switchSub, { color: theme.colors.textSecondary }]}>
                One calm reminder on your chosen day each week.
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </AppCard>

        <AppButton
          title="Save & Go to Dashboard"
          onPress={handleSave}
          loading={saving}
          icon="checkmark-circle-outline"
          size="lg"
          style={styles.saveBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 4,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  switchSub: {
    fontSize: 12,
    marginTop: 2,
  },
  saveBtn: {
    marginTop: 18,
  },
});
