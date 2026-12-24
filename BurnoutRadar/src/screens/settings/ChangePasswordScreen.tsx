import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { AppButton, AppCard, AppHeader, AppTextInput } from '../../components';

type Props = NativeStackScreenProps<RootStackParamList, 'ChangePassword'>;

export function ChangePasswordScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setError('');
    setSuccess('');
    if (!user) return;
    if (next.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (next !== confirm) {
      setError('New passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authService.changePassword(user.id, current, next);
      setSuccess('Password updated successfully.');
      setCurrent('');
      setNext('');
      setConfirm('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader title="Change Password" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppCard>
          <AppTextInput
            label="Current Password"
            value={current}
            onChangeText={setCurrent}
            isPassword
            leftIcon="lock-closed-outline"
          />
          <AppTextInput
            label="New Password"
            value={next}
            onChangeText={setNext}
            isPassword
            leftIcon="key-outline"
          />
          <AppTextInput
            label="Confirm New Password"
            value={confirm}
            onChangeText={setConfirm}
            isPassword
            leftIcon="shield-checkmark-outline"
          />
          {error ? (
            <Text style={{ color: theme.colors.danger, fontSize: 13, marginBottom: 10 }}>
              {error}
            </Text>
          ) : null}
          {success ? (
            <Text style={{ color: theme.colors.success, fontSize: 13, fontWeight: '600', marginBottom: 10 }}>
              {success}
            </Text>
          ) : null}
          <AppButton title="Update Password" onPress={handleSave} loading={loading} />
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 18 },
});
