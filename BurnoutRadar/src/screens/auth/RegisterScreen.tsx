import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  AppButton,
  AppCard,
  AppHeader,
  AppTextInput,
  ProgressBar,
} from '../../components';
import {
  evaluatePasswordStrength,
  validateRegistrationInput,
} from '../../utils/validationUtils';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async () => {
    setFormError('');
    const validation = validateRegistrationInput({
      fullName,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        fullName,
        email,
        password,
        organization,
        jobRole,
      });
      // Navigation automatically transitions to ProfileSetup inside Main stack
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Create Account"
        subtitle="Start tracking your weekly well-being"
        onBack={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppCard>
            {formError ? (
              <View style={[styles.errorBanner, { backgroundColor: theme.colors.dangerBg }]}>
                <Ionicons name="alert-circle-outline" size={18} color={theme.colors.danger} />
                <Text style={[styles.errorBannerText, { color: theme.colors.danger }]}>
                  {formError}
                </Text>
              </View>
            ) : null}

            <AppTextInput
              label="Full Name *"
              placeholder="Alex Morgan"
              leftIcon="person-outline"
              value={fullName}
              onChangeText={setFullName}
              error={errors.fullName}
              autoCapitalize="words"
            />
            <AppTextInput
              label="Email Address *"
              placeholder="alex@example.com"
              leftIcon="mail-outline"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <AppTextInput
              label="Password *"
              placeholder="Minimum 8 characters"
              leftIcon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
              isPassword
            />
            {password.length > 0 ? (
              <View style={styles.strengthWrap}>
                <ProgressBar
                  value={(strength.score / 4) * 100}
                  color={strength.color}
                  height={6}
                  label={`Password strength: ${strength.label}`}
                  showPercent={false}
                />
              </View>
            ) : null}

            <AppTextInput
              label="Confirm Password *"
              placeholder="Re-enter your password"
              leftIcon="shield-checkmark-outline"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              error={errors.confirmPassword}
              isPassword
            />
            <AppTextInput
              label="Workplace / Organization (optional)"
              placeholder="e.g., Studio North"
              leftIcon="business-outline"
              value={organization}
              onChangeText={setOrganization}
            />
            <AppTextInput
              label="Job Role (optional)"
              placeholder="e.g., Product Designer"
              leftIcon="briefcase-outline"
              value={jobRole}
              onChangeText={setJobRole}
            />

            <Pressable
              onPress={() => setAcceptedTerms((v) => !v)}
              style={styles.termsRow}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptedTerms }}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: acceptedTerms ? theme.colors.primary : 'transparent',
                    borderColor: errors.acceptedTerms
                      ? theme.colors.danger
                      : acceptedTerms
                        ? theme.colors.primary
                        : theme.colors.border,
                  },
                ]}
              >
                {acceptedTerms ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
              </View>
              <Text style={[styles.termsText, { color: theme.colors.textSecondary }]}>
                I understand BurnoutRadar is a personal wellness tool (not medical advice) and I
                agree to the privacy notice.
              </Text>
            </Pressable>
            {errors.acceptedTerms ? (
              <Text style={[styles.termsError, { color: theme.colors.danger }]}>
                {errors.acceptedTerms}
              </Text>
            ) : null}

            <AppButton
              title="Create Account"
              onPress={handleSubmit}
              loading={submitting}
              icon="arrow-forward-outline"
              style={styles.submitBtn}
            />
          </AppCard>

          <View style={styles.footer}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>
              Already have an account?{' '}
            </Text>
            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 14 }}>
                Log in
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  strengthWrap: {
    marginTop: -6,
    marginBottom: 14,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  termsError: {
    fontSize: 12,
    marginTop: 6,
  },
  submitBtn: {
    marginTop: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
});
