import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { AppCard, AppHeader } from '../../components';
import { DAYS_OF_WEEK } from '../../constants/assessment';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationSettings'>;

const TIME_SLOTS = ['08:00', '09:00', '12:00', '17:00', '18:00', '20:00'];

export function NotificationSettingsScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { settings, updateSettings } = useAuth();
  const [notice, setNotice] = useState('');

  if (!settings) return null;

  const update = async (patch: Parameters<typeof updateSettings>[0]) => {
    setNotice('');
    await updateSettings(patch);
    setNotice(
      Platform.OS === 'web'
        ? 'Preferences saved (native push reminders run on iOS & Android).'
        : 'Reminder preferences saved.'
    );
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Notifications"
        subtitle="Gentle, non-intrusive reminders"
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {notice ? (
          <View style={[styles.notice, { backgroundColor: theme.colors.accentLight }]}>
            <Text style={{ color: theme.colors.accent, fontSize: 12, fontWeight: '600' }}>
              {notice}
            </Text>
          </View>
        ) : null}

        <AppCard style={styles.card}>
          {[
            {
              key: 'notificationsEnabled' as const,
              title: 'Allow Reminders',
              sub: 'Master toggle for all BurnoutRadar notifications',
              value: settings.notificationsEnabled,
            },
            {
              key: 'weeklyCheckInReminder' as const,
              title: 'Weekly Assessment Reminder',
              sub: `Once a week on ${settings.checkinDay}`,
              value: settings.weeklyCheckInReminder,
            },
            {
              key: 'dailyMoodReminder' as const,
              title: 'Daily Mood Check-in',
              sub: 'Gentle prompt to pause and notice your energy',
              value: settings.dailyMoodReminder,
            },
            {
              key: 'breakReminders' as const,
              title: 'Short Break Reminders',
              sub: `Every ${settings.breakIntervalMinutes} minutes while active`,
              value: settings.breakReminders,
            },
            {
              key: 'progressNotification' as const,
              title: 'Weekly Progress Summary',
              sub: 'Highlight gentle improvements over time',
              value: settings.progressNotification,
            },
            {
              key: 'monthlyReportNotification' as const,
              title: 'Monthly Report Availability',
              sub: 'Notify when a new monthly summary is ready',
              value: settings.monthlyReportNotification,
            },
          ].map((item, idx, arr) => (
            <View
              key={item.key}
              style={[
                styles.switchRow,
                idx < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
              ]}
            >
              <View style={styles.flex}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>{item.title}</Text>
                <Text style={[styles.rowSub, { color: theme.colors.textSecondary }]}>{item.sub}</Text>
              </View>
              <Switch
                value={item.value}
                disabled={item.key !== 'notificationsEnabled' && !settings.notificationsEnabled}
                onValueChange={(val) => update({ [item.key]: val })}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </AppCard>

        <AppCard style={styles.card}>
          <Text style={[styles.sectionLbl, { color: theme.colors.text }]}>
            Preferred Check-in Day
          </Text>
          <View style={styles.chipRow}>
            {DAYS_OF_WEEK.map((d) => {
              const active = settings.checkinDay === d;
              return (
                <Pressable
                  key={d}
                  onPress={() => update({ checkinDay: d })}
                  style={[
                    styles.chip,
                    { backgroundColor: active ? theme.colors.primary : theme.colors.surfaceAlt },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: active ? '#FFFFFF' : theme.colors.text,
                    }}
                  >
                    {d.slice(0, 3)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLbl, { color: theme.colors.text, marginTop: 12 }]}>
            Reminder Time
          </Text>
          <View style={styles.chipRow}>
            {TIME_SLOTS.map((slot) => {
              const active = settings.reminderTime === slot;
              return (
                <Pressable
                  key={slot}
                  onPress={() => update({ reminderTime: slot })}
                  style={[
                    styles.chip,
                    { backgroundColor: active ? theme.colors.accent : theme.colors.surfaceAlt },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: active ? '#FFFFFF' : theme.colors.text,
                    }}
                  >
                    {slot}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  notice: { padding: 12, borderRadius: 12, marginBottom: 12 },
  card: { marginBottom: 14 },
  switchRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 10 },
  rowTitle: { fontSize: 14, fontWeight: '700' },
  rowSub: { fontSize: 12, marginTop: 2 },
  sectionLbl: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
});
