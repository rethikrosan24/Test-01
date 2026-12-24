import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useAssessments } from '../../context/AssessmentContext';
import {
  AppCard,
  AppHeader,
  ConfirmationDialog,
  CustomModal,
} from '../../components';
import { ThemePreference } from '../../types';
import { FAQ_ITEMS } from '../../constants/wellness';
import { WELLNESS_DISCLAIMER } from '../../constants/assessment';
import { reportService } from '../../services/reportService';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const { theme, preference } = useTheme();
  const { user, updateSettings, logout, deleteAccount } = useAuth();
  const { assessments, recommendations, moods, clearAllAssessments } = useAssessments();

  const [faqOpen, setFaqOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleExportData = async () => {
    if (!user) return;
    setStatusMsg('');
    try {
      await reportService.exportPersonalDataJson({
        user,
        assessments,
        recommendations,
        moods,
      });
      setStatusMsg('Personal data export ready.');
    } catch {
      setStatusMsg('Unable to export data right now.');
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Settings & Privacy"
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {statusMsg ? (
          <View style={[styles.toast, { backgroundColor: theme.colors.accentLight }]}>
            <Text style={{ color: theme.colors.accent, fontSize: 13, fontWeight: '600' }}>
              {statusMsg}
            </Text>
          </View>
        ) : null}

        {/* Appearance */}
        <Text style={[styles.groupTitle, { color: theme.colors.textSecondary }]}>APPEARANCE</Text>
        <AppCard style={styles.groupCard}>
          <Text style={[styles.rowTitle, { color: theme.colors.text, marginBottom: 10 }]}>
            Theme Mode
          </Text>
          <View style={styles.themeRow}>
            {(
              [
                { key: 'light', label: 'Light', icon: 'sunny-outline' },
                { key: 'dark', label: 'Dark', icon: 'moon-outline' },
                { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
              ] as { key: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[]
            ).map((opt) => {
              const active = preference === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => updateSettings({ theme: opt.key })}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor: active ? theme.colors.primary : theme.colors.surfaceAlt,
                    },
                  ]}
                >
                  <Ionicons
                    name={opt.icon}
                    size={16}
                    color={active ? '#FFFFFF' : theme.colors.text}
                  />
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: active ? '#FFFFFF' : theme.colors.text,
                    }}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </AppCard>

        {/* Account */}
        <Text style={[styles.groupTitle, { color: theme.colors.textSecondary }]}>ACCOUNT</Text>
        <AppCard padding={4} style={styles.groupCard}>
          {[
            { label: 'Edit Profile', icon: 'person-outline' as const, onPress: () => navigation.navigate('EditProfile') },
            { label: 'Change Password', icon: 'key-outline' as const, onPress: () => navigation.navigate('ChangePassword') },
            { label: 'Notifications & Reminders', icon: 'notifications-outline' as const, onPress: () => navigation.navigate('NotificationSettings') },
            { label: 'Log Out', icon: 'log-out-outline' as const, onPress: () => logout() },
          ].map((item, idx, arr) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={[
                styles.row,
                idx < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
              ]}
            >
              <Ionicons name={item.icon} size={19} color={theme.colors.primary} />
              <Text style={[styles.rowLabel, { color: theme.colors.text }]}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={17} color={theme.colors.textSecondary} />
            </Pressable>
          ))}
        </AppCard>

        {/* Privacy */}
        <Text style={[styles.groupTitle, { color: theme.colors.textSecondary }]}>PRIVACY & DATA</Text>
        <AppCard padding={4} style={styles.groupCard}>
          {[
            { label: 'Privacy Information', icon: 'shield-checkmark-outline' as const, color: theme.colors.accent, onPress: () => setPrivacyOpen(true) },
            { label: 'Download Personal Data (JSON)', icon: 'download-outline' as const, color: theme.colors.primary, onPress: handleExportData },
            { label: 'Delete Assessment History', icon: 'trash-outline' as const, color: theme.colors.warning, onPress: () => setConfirmClearHistory(true) },
            { label: 'Delete Account', icon: 'warning-outline' as const, color: theme.colors.danger, onPress: () => setConfirmDeleteAccount(true) },
          ].map((item, idx, arr) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={[
                styles.row,
                idx < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
              ]}
            >
              <Ionicons name={item.icon} size={19} color={item.color} />
              <Text
                style={[
                  styles.rowLabel,
                  { color: item.label === 'Delete Account' ? theme.colors.danger : theme.colors.text },
                ]}
              >
                {item.label}
              </Text>
              <Ionicons name="chevron-forward" size={17} color={theme.colors.textSecondary} />
            </Pressable>
          ))}
        </AppCard>

        {/* Support */}
        <Text style={[styles.groupTitle, { color: theme.colors.textSecondary }]}>SUPPORT</Text>
        <AppCard padding={4} style={styles.groupCard}>
          {[
            { label: 'Help Centre & FAQ', icon: 'help-circle-outline' as const, onPress: () => setFaqOpen(true) },
            { label: 'About BurnoutRadar', icon: 'information-circle-outline' as const, onPress: () => setAboutOpen(true) },
          ].map((item, idx, arr) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={[
                styles.row,
                idx < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
              ]}
            >
              <Ionicons name={item.icon} size={19} color={theme.colors.textSecondary} />
              <Text style={[styles.rowLabel, { color: theme.colors.text }]}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={17} color={theme.colors.textSecondary} />
            </Pressable>
          ))}
        </AppCard>
      </ScrollView>

      <CustomModal visible={faqOpen} onClose={() => setFaqOpen(false)} title="Frequently Asked Questions">
        <View style={{ gap: 14 }}>
          {FAQ_ITEMS.map((item) => (
            <View key={item.q}>
              <Text style={[styles.faqQ, { color: theme.colors.text }]}>{item.q}</Text>
              <Text style={[styles.faqA, { color: theme.colors.textSecondary }]}>{item.a}</Text>
            </View>
          ))}
        </View>
      </CustomModal>

      <CustomModal visible={privacyOpen} onClose={() => setPrivacyOpen(false)} title="Your Privacy">
        <Text style={[styles.faqA, { color: theme.colors.textSecondary, marginBottom: 12 }]}>
          BurnoutRadar is designed around strict personal privacy. Your assessments, mood logs, and
          journal entries belong solely to you.
        </Text>
        <Text style={[styles.faqA, { color: theme.colors.textSecondary, marginBottom: 12 }]}>
          • No automatic sharing with employers, managers, or third parties.{'\n'}
          • Reports are exported only when you explicitly tap Export or Share.{'\n'}
          • Journal entries are excluded from reports by default.{'\n'}
          • You can download or permanently delete your data at any time.
        </Text>
        <Text style={[styles.faqA, { color: theme.colors.textSecondary }]}>
          {WELLNESS_DISCLAIMER}
        </Text>
      </CustomModal>

      <CustomModal visible={aboutOpen} onClose={() => setAboutOpen(false)} title="About BurnoutRadar">
        <Text style={[styles.faqQ, { color: theme.colors.primary, marginBottom: 6 }]}>
          BurnoutRadar v1.0.0
        </Text>
        <Text style={[styles.faqA, { color: theme.colors.textSecondary, marginBottom: 10 }]}>
          “Understand Your Energy. Protect Your Well-being.”
        </Text>
        <Text style={[styles.faqA, { color: theme.colors.textSecondary }]}>
          A weekly mental well-being monitoring tool built for working professionals to spot early
          strain signals across workload, sleep, control, and recovery.
        </Text>
      </CustomModal>

      <ConfirmationDialog
        visible={confirmClearHistory}
        title="Delete Assessment History?"
        message="This removes all stored weekly assessments and clears your trend charts. This action cannot be undone."
        confirmText="Delete All"
        destructive
        onConfirm={async () => {
          await clearAllAssessments();
          setConfirmClearHistory(false);
          setStatusMsg('Assessment history deleted.');
        }}
        onCancel={() => setConfirmClearHistory(false)}
      />

      <ConfirmationDialog
        visible={confirmDeleteAccount}
        title="Delete Account?"
        message="This permanently removes your profile, assessments, recommendations, moods, and private journal entries."
        confirmText="Delete Account"
        destructive
        onConfirm={async () => {
          setConfirmDeleteAccount(false);
          await deleteAccount();
        }}
        onCancel={() => setConfirmDeleteAccount(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 36 },
  toast: { padding: 12, borderRadius: 12, marginBottom: 12 },
  groupTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 7,
    marginTop: 10,
    marginLeft: 4,
  },
  groupCard: { marginBottom: 6 },
  rowTitle: { fontSize: 14, fontWeight: '700' },
  themeRow: { flexDirection: 'row', gap: 8 },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 12,
  },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
  faqQ: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  faqA: { fontSize: 13, lineHeight: 20 },
});
