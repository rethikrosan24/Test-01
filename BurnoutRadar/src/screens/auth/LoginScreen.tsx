import React, { useEffect, useState } from 'react';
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
import { authService } from '../../services/authService';
import { isSupabaseConfigured } from '../../config/supabase';
import { AppButton, AppCard, AppHeader, AppTextInput, BrandLogo } from '../../components';
import { validateLoginInput } from '../../utils/validationUtils';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    authService.getRememberedEmail().then((saved) => {
      if (saved) setEmail(saved);
    });
  }, []);

  const handleLogin = async () => {
    setFormError('');
    const validation = validateLoginInput(email, password);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      await login(email, password, rememberMe);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader title="Welcome Back" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoWrap}>
            <BrandLogo size={62} />
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Sign in to continue your weekly wellness journey
            </Text>
          </View>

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
              label="Email Address"
              placeholder="alex@example.com"
              leftIcon="mail-outline"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <AppTextInput
              label="Password"
              placeholder="Enter your password"
              leftIcon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
              isPassword
            />

            <View style={styles.optionsRow}>
              <Pressable
                onPress={() => setRememberMe((v) => !v)}
                style={styles.rememberRow}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberMe }}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      backgroundColor: rememberMe ? theme.colors.primary : 'transparent',
                      borderColor: rememberMe ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                >
                  {rememberMe ? <Ionicons name="checkmark" size={13} color="#FFFFFF" /> : null}
                </View>
                <Text style={{ color: theme.colors.text, fontSize: 13, fontWeight: '500' }}>
                  Remember me
                </Text>
              </Pressable>

              <Pressable
                onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })}
              >
                <Text style={{ color: theme.colors.primary, fontSize: 13, fontWeight: '600' }}>
                  Forgot password?
                </Text>
              </Pressable>
            </View>

            <AppButton
              title="Login"
              onPress={handleLogin}
              loading={submitting}
              icon="log-in-outline"
              style={styles.loginBtn}
            />
          </AppCard>

          <View
            style={[
              styles.modeBadge,
              { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border },
            ]}
          >
            <Ionicons
              name={isSupabaseConfigured ? 'cloud-done-outline' : 'phone-portrait-outline'}
              size={15}
              color={theme.colors.accent}
            />
            <Text style={[styles.modeText, { color: theme.colors.textSecondary }]}>
              {isSupabaseConfigured
                ? 'Cloud sync active via Supabase'
                : 'Offline-first mode: data stays privately on your device'}
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>
              New to BurnoutRadar?{' '}
            </Text>
            <Pressable onPress={() => navigation.navigate('Register')}>
              <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 14 }}>
                Create an account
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
  logoWrap: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 22,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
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
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginBtn: {
    marginTop: 4,
  },
  modeBadge: {
    marginTop: 18,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 22,
  },
});
