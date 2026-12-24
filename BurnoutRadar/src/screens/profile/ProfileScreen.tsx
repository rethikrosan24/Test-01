import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useAssessments } from '../../context/AssessmentContext';
import { RootStackParamList } from '../../navigation/types';
import { AppButton, AppCard, ConfirmationDialog } from '../../components';
import { calculateWeeklyStreak } from '../../utils/dateUtils';
import { isSupabaseConfigured } from '../../config/supabase';

type RootNav = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const { assessments, recommendations, journal } = useAssessments();
  const nav = useNavigation<RootNav>();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const streak = calculateWeeklyStreak(assessments.map((a) => a.assessmentDate));
  const doneActions = recommendations.filter((r) => r.completed).length;

  const menuRows = [
    {
      label: 'Edit Profile',
      icon: 'person-outline' as const,
      color: '#6956D8',
      onPress: () => nav.navigate('EditProfile'),
    },
    {
      label: 'Monthly Wellness Report',
      icon: 'document-text-outline' as const,
      color: '#36B8A5',
      onPress: () => nav.navigate('MonthlyReport'),
    },
    {
      label: 'Assessment History',
      icon: 'time-outline' as const,
      color: '#5386E4',
      onPress: () => nav.navigate('AssessmentHistory'),
    },
    {
      label: 'Notifications & Reminders',
      icon: 'notifications-outline' as const,
      color: '#F2A93B',
      onPress: () => nav.navigate('NotificationSettings'),
    },
    {
      label: 'Settings & Privacy',
      icon: 'settings-outline' as const,
      color: '#85849A',
      onPress: () => nav.navigate('Settings'),
    },
  ];

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.pageTitle, { color: theme.colors.text }]}>Profile</Text>

        <AppCard style={styles.heroCard} padding={20}>
          <View style={[styles.avatar, { backgroundColor: theme.colors.primaryLight }]}>
            <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
              {(user?.fullName || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.name, { color: theme.colors.text }]}>{user?.fullName}</Text>
          <Text style={[styles.email, { color: theme.colors.textSecondary }]}>{user?.email}</Text>
          {user?.jobRole || user?.workArrangement ? (
            <View style={[styles.rolePill, { backgroundColor: theme.colors.surfaceAlt }]}>
              <Text style={[styles.roleText, { color: theme.colors.text }]}>
                {[user.jobRole, user.workArrangement].filter(Boolean).join(' • ')}
              </Text>
            </View>
          ) : null}

          <View style={[styles.statsRow, { borderTopColor: theme.colors.border }]}>
            <View style={styles.statCell}>
              <Text style={[styles.statVal, { color: theme.colors.primary }]}>
                {assessments.length}
              </Text>
              <Text style={[styles.statLbl, { color: theme.colors.textSecondary }]}>Check-ins</Text>
            </View>
            <View style={styles.statCell}>
              <Text style={[styles.statVal, { color: theme.colors.accent }]}>{streak}w</Text>
              <Text style={[styles.statLbl, { color: theme.colors.textSecondary }]}>Streak</Text>
            </View>
            <View style={styles.statCell}>
              <Text style={[styles.statVal, { color: theme.colors.success }]}>{doneActions}</Text>
              <Text style={[styles.statLbl, { color: theme.colors.textSecondary }]}>Actions</Text>
            </View>
            <View style={styles.statCell}>
              <Text style={[styles.statVal, { color: theme.colors.warning }]}>
                {journal.length}
              </Text>
              <Text style={[styles.statLbl, { color: theme.colors.textSecondary }]}>Journal</Text>
            </View>
          </View>
        </AppCard>

        <AppCard padding={6} style={styles.menuCard}>
          {menuRows.map((row, idx) => (
            <Pressable
              key={row.label}
              onPress={row.onPress}
              style={({ pressed }) => [
                styles.menuRow,
                idx < menuRows.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.colors.border,
                },
                pressed && { backgroundColor: theme.colors.surfaceAlt },
              ]}
            >
              <View style={[styles.menuIcon, { backgroundColor: row.color + '1A' }]}>
                <Ionicons name={row.icon} size={19} color={row.color} />
              </View>
              <Text style={[styles.menuLabel, { color: theme.colors.text }]}>{row.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.textSecondary} />
            </Pressable>
          ))}
        </AppCard>

        <View style={[styles.storagePill, { backgroundColor: theme.colors.surfaceAlt }]}>
          <Ionicons
            name={isSupabaseConfigured ? 'cloud-done-outline' : 'shield-checkmark-outline'}
            size={16}
            color={theme.colors.accent}
          />
          <Text style={[styles.storageText, { color: theme.colors.textSecondary }]}>
            {isSupabaseConfigured
              ? 'Secured with Supabase Auth & Row Level Security'
              : 'Stored privately on this device (offline-first mode)'}
          </Text>
        </View>

        <AppButton
          title="Log Out"
          onPress={() => setLogoutOpen(true)}
          variant="danger"
          icon="log-out-outline"
        />
      </ScrollView>

      <ConfirmationDialog
        visible={logoutOpen}
        title="Log Out?"
        message="Your assessments, preferences, and private journal remain saved safely."
        confirmText="Log Out"
        destructive
        onConfirm={async () => {
          setLogoutOpen(false);
          await logout();
        }}
        onCancel={() => setLogoutOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 32 },
  pageTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4, marginBottom: 14 },
  heroCard: { alignItems: 'center', marginBottom: 16 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 30, fontWeight: '800' },
  name: { fontSize: 21, fontWeight: '800' },
  email: { fontSize: 13, marginTop: 2 },
  rolePill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, marginTop: 10 },
  roleText: { fontSize: 12, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    borderTopWidth: 1,
    marginTop: 18,
    paddingTop: 14,
  },
  statCell: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: '800' },
  statLbl: { fontSize: 11, marginTop: 2 },
  menuCard: { marginBottom: 14 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 12,
  },
  menuIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  storagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  storageText: { fontSize: 12, fontWeight: '500' },
});
