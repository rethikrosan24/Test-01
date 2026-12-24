import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { AppButton, BrandLogo, WellnessHeroIllustration } from '../../components';
import { WELLNESS_DISCLAIMER } from '../../constants/assessment';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const HIGHLIGHTS = [
  { icon: 'pulse-outline' as const, label: 'Weekly 4-factor check-ins', color: '#6956D8' },
  { icon: 'trending-down-outline' as const, label: 'Spot early strain trends', color: '#36B8A5' },
  { icon: 'shield-checkmark-outline' as const, label: 'Private & self-directed', color: '#F2A93B' },
];

export function WelcomeScreen({ navigation }: Props) {
  const { theme } = useTheme();

  return (
    <LinearGradient
      colors={
        theme.isDark
          ? ['#121121', '#1A1731', '#132428']
          : ['#F7F5FF', '#EFEAFF', '#E8F9F6']
      }
      style={styles.flex}
    >
      <SafeAreaView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <BrandLogo size={42} />
            <Text style={[styles.brandName, { color: theme.colors.text }]}>BurnoutRadar</Text>
          </View>

          <View style={styles.heroWrap}>
            <WellnessHeroIllustration width={290} height={212} />
          </View>

          <Text style={[styles.heading, { color: theme.colors.text }]}>
            Your Well-being Matters.
          </Text>
          <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
            Check in weekly across workload, sleep, control, and recovery. Understand your
            energy patterns early and take small, practical steps toward healthier boundaries.
          </Text>

          <View style={styles.highlights}>
            {HIGHLIGHTS.map((item) => (
              <View
                key={item.label}
                style={[
                  styles.pill,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Ionicons name={item.icon} size={17} color={item.color} />
                <Text style={[styles.pillText, { color: theme.colors.text }]}>{item.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <AppButton
              title="Get Started"
              onPress={() => navigation.navigate('Register')}
              size="lg"
              icon="sparkles-outline"
            />
            <View style={styles.rowBtns}>
              <AppButton
                title="Login"
                onPress={() => navigation.navigate('Login')}
                variant="outline"
                style={styles.halfBtn}
              />
              <AppButton
                title="Register"
                onPress={() => navigation.navigate('Register')}
                variant="secondary"
                style={styles.halfBtn}
              />
            </View>
          </View>

          <Text style={[styles.disclaimer, { color: theme.colors.textSecondary }]}>
            {WELLNESS_DISCLAIMER}
          </Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 28,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroWrap: {
    alignItems: 'center',
    marginVertical: 14,
  },
  heading: {
    fontSize: 29,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  desc: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 6,
  },
  highlights: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    marginTop: 26,
    gap: 12,
  },
  rowBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  halfBtn: {
    flex: 1,
  },
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 18,
  },
});
