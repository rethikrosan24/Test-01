import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { authService } from '../../services/authService';
import { AppButton, AppCard, AppHeader, AppTextInput } from '../../components';
import { isValidEmail } from '../../utils/validationUtils';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localResetAllowed, setLocalResetAllowed] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequest = async () => {
    setError('');
    setMessage('');
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.requestPasswordReset(email);
      setMessage(res.message);
      setLocalResetAllowed(res.isLocal);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process reset request.');
    } finally {
      setLoading(false);
    }
  };

  const handleLocalReset = async () => {
    setError('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authService.resetLocalPassword(email, newPassword);
      setMessage('Your password has been updated. You can now log in.');
      setLocalResetAllowed(false);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Reset Password"
        subtitle="Regain access to your account"
        onBack={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <AppCard>
            <Text style={[styles.intro, { color: theme.colors.textSecondary }]}>
              Enter the email linked to your BurnoutRadar account to reset your password.
            </Text>

            {error ? (
              <View style={[styles.banner, { backgroundColor: theme.colors.dangerBg }]}>
                <Ionicons name="alert-circle-outline" size={18} color={theme.colors.danger} />
                <Text style={[styles.bannerText, { color: theme.colors.danger }]}>{error}</Text>
              </View>
            ) : null}

            {message ? (
              <View style={[styles.banner, { backgroundColor: theme.colors.successBg }]}>
                <Ionicons name="checkmark-circle-outline" size={18} color={theme.colors.success} />
                <Text style={[styles.bannerText, { color: theme.colors.success }]}>{message}</Text>
              </View>
            ) : null}

            <AppTextInput
              label="Email Address"
              placeholder="alex@example.com"
              leftIcon="mail-outline"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            {!localResetAllowed ? (
              <AppButton
                title="Continue"
                onPress={handleRequest}
                loading={loading}
                icon="mail-open-outline"
              />
            ) : (
              <>
                <AppTextInput
                  label="New Password"
                  placeholder="At least 8 characters"
                  leftIcon="lock-closed-outline"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  isPassword
                />
                <AppTextInput
                  label="Confirm New Password"
                  placeholder="Re-enter new password"
                  leftIcon="shield-checkmark-outline"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  isPassword
                />
                <AppButton
                  title="Update Password"
                  onPress={handleLocalReset}
                  loading={loading}
                  icon="checkmark-outline"
                />
              </>
            )}

            <AppButton
              title="Back to Login"
              onPress={() => navigation.navigate('Login')}
              variant="ghost"
              style={styles.backBtn}
            />
          </AppCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 18 },
  intro: { fontSize: 14, lineHeight: 21, marginBottom: 16 },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  bannerText: { flex: 1, fontSize: 13, lineHeight: 19, fontWeight: '500' },
  backBtn: { marginTop: 10 },
});
