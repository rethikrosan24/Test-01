import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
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

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

export function EditProfileScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { user, updateProfile, updateSettings } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [organization, setOrganization] = useState(user?.organization ?? '');
  const [jobRole, setJobRole] = useState(user?.jobRole ?? '');
  const [industry, setIndustry] = useState(user?.industry ?? '');
  const [arrangement, setArrangement] = useState<WorkArrangement | undefined>(
    user?.workArrangement
  );
  const [workingHours, setWorkingHours] = useState(user?.typicalWorkingHours ?? '30–40 hrs/week');
  const [checkInDay, setCheckInDay] = useState(user?.preferredCheckInDay ?? 'Sunday');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await updateProfile({
        fullName: fullName.trim() || user?.fullName || 'Member',
        organization: organization.trim() || undefined,
        jobRole: jobRole.trim() || undefined,
        industry: industry || undefined,
        workArrangement: arrangement,
        typicalWorkingHours: workingHours,
        preferredCheckInDay: checkInDay,
      });
      await updateSettings({ checkinDay: checkInDay });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader title="Edit Profile" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <AppCard>
          <AppTextInput label="Full Name" value={fullName} onChangeText={setFullName} leftIcon="person-outline" />
          <AppTextInput label="Job Role (optional)" value={jobRole} onChangeText={setJobRole} leftIcon="briefcase-outline" />
          <AppTextInput label="Organization (optional)" value={organization} onChangeText={setOrganization} leftIcon="business-outline" />

          <Text style={[styles.lbl, { color: theme.colors.text }]}>Working Arrangement</Text>
          <View style={styles.row}>
            {WORK_ARRANGEMENTS.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => setArrangement(arrangement === opt ? undefined : opt)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      arrangement === opt ? theme.colors.primary : theme.colors.surfaceAlt,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: arrangement === opt ? '#FFFFFF' : theme.colors.text,
                  }}
                >
                  {opt}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.lbl, { color: theme.colors.text }]}>Industry</Text>
          <View style={styles.row}>
            {INDUSTRIES.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => setIndustry(industry === opt ? '' : opt)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      industry === opt ? theme.colors.accent : theme.colors.surfaceAlt,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: industry === opt ? '#FFFFFF' : theme.colors.text,
                  }}
                >
                  {opt}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.lbl, { color: theme.colors.text }]}>Typical Hours</Text>
          <View style={styles.row}>
            {WORKING_HOURS_OPTIONS.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => setWorkingHours(opt)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      workingHours === opt ? theme.colors.primaryLight : theme.colors.surfaceAlt,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: workingHours === opt ? theme.colors.primary : theme.colors.text,
                  }}
                >
                  {opt}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.lbl, { color: theme.colors.text }]}>Preferred Check-in Day</Text>
          <View style={styles.row}>
            {DAYS_OF_WEEK.map((d) => (
              <Pressable
                key={d}
                onPress={() => setCheckInDay(d)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      checkInDay === d ? theme.colors.primary : theme.colors.surfaceAlt,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: checkInDay === d ? '#FFFFFF' : theme.colors.text,
                  }}
                >
                  {d.slice(0, 3)}
                </Text>
              </Pressable>
            ))}
          </View>

          {saved ? (
            <Text style={{ color: theme.colors.success, fontWeight: '700', marginBottom: 10 }}>
              Profile updated successfully!
            </Text>
          ) : null}
          <AppButton title="Save Changes" onPress={handleSave} loading={saving} />
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  lbl: { fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
});
