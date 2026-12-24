import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { AppButton, AppCard, AppHeader } from '../../components';

type Props = NativeStackScreenProps<RootStackParamList, 'BreathingExercise'>;

type Phase = 'Ready' | 'Inhale' | 'Hold' | 'Exhale';

const PHASE_DURATION: Record<Exclude<Phase, 'Ready'>, number> = {
  Inhale: 4,
  Hold: 4,
  Exhale: 6,
};

export function BreathingExerciseScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('Ready');
  const [phaseSeconds, setPhaseSeconds] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [cycles, setCycles] = useState(0);

  const scale = useRef(new Animated.Value(0.68)).current;
  const phaseRef = useRef<Phase>('Ready');
  const phaseLeftRef = useRef(0);

  useEffect(() => {
    if (!running) {
      Animated.timing(scale, {
        toValue: 0.68,
        duration: 400,
        useNativeDriver: true,
      }).start();
      return;
    }

    const startPhase = (next: Exclude<Phase, 'Ready'>) => {
      phaseRef.current = next;
      phaseLeftRef.current = PHASE_DURATION[next];
      setPhase(next);
      setPhaseSeconds(PHASE_DURATION[next]);

      const target = next === 'Inhale' ? 1.05 : next === 'Hold' ? 1.05 : 0.65;
      Animated.timing(scale, {
        toValue: target,
        duration: PHASE_DURATION[next] * 1000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start();
    };

    startPhase('Inhale');

    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      phaseLeftRef.current -= 1;
      if (phaseLeftRef.current <= 0) {
        if (phaseRef.current === 'Inhale') {
          startPhase('Hold');
        } else if (phaseRef.current === 'Hold') {
          startPhase('Exhale');
        } else {
          setCycles((c) => c + 1);
          startPhase('Inhale');
        }
      } else {
        setPhaseSeconds(phaseLeftRef.current);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [running, scale]);

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleToggle = () => {
    if (running) {
      setRunning(false);
      setPhase('Ready');
      setPhaseSeconds(0);
    } else {
      setElapsedSeconds(0);
      setCycles(0);
      setRunning(true);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Breathing Exercise"
        subtitle="4-4-6 calming rhythm"
        onBack={() => navigation.goBack()}
      />
      <View style={styles.body}>
        <View style={styles.circleArea}>
          <Animated.View
            style={[
              styles.outerRing,
              {
                backgroundColor: theme.colors.primaryLight,
                transform: [{ scale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.innerCircle,
              {
                backgroundColor:
                  phase === 'Exhale' ? theme.colors.accent : theme.colors.primary,
                transform: [{ scale }],
              },
            ]}
          >
            <Text style={styles.phaseText}>{phase}</Text>
            {running ? <Text style={styles.countText}>{phaseSeconds}s</Text> : null}
          </Animated.View>
        </View>

        <Text style={[styles.guide, { color: theme.colors.textSecondary }]}>
          {phase === 'Ready'
            ? 'Find a comfortable seat. Press Start to begin a slow, soothing 4-4-6 breathing cycle.'
            : phase === 'Inhale'
              ? 'Breathe in softly through your nose...'
              : phase === 'Hold'
                ? 'Rest gently at the top of your breath...'
                : 'Release slowly through your mouth...'}
        </Text>

        <AppCard variant="soft" style={styles.statsCard} padding={14}>
          <View style={styles.statsRow}>
            <View style={styles.statCell}>
              <Text style={[styles.statVal, { color: theme.colors.primary }]}>
                {formatTimer(elapsedSeconds)}
              </Text>
              <Text style={[styles.statLbl, { color: theme.colors.textSecondary }]}>
                Session Timer
              </Text>
            </View>
            <View style={styles.statCell}>
              <Text style={[styles.statVal, { color: theme.colors.accent }]}>{cycles}</Text>
              <Text style={[styles.statLbl, { color: theme.colors.textSecondary }]}>
                Cycles Completed
              </Text>
            </View>
          </View>
        </AppCard>

        <AppButton
          title={running ? 'Stop Session' : 'Start Breathing'}
          onPress={handleToggle}
          variant={running ? 'danger' : 'primary'}
          icon={running ? 'stop-circle-outline' : 'play-circle-outline'}
          size="lg"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: {
    flex: 1,
    paddingHorizontal: 22,
    paddingBottom: 32,
    justifyContent: 'space-between',
  },
  circleArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 260,
  },
  outerRing: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    opacity: 0.7,
  },
  innerCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  countText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  guide: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 18,
  },
  statsCard: { marginBottom: 18 },
  statsRow: { flexDirection: 'row' },
  statCell: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 24, fontWeight: '800' },
  statLbl: { fontSize: 12, marginTop: 2 },
});
