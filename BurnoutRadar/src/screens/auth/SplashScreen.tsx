import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandLogo, WellnessHeroIllustration } from '../../components';

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;
  const pulse = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.35, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();

    const timer = setTimeout(onFinish, 1750);
    return () => {
      loop.stop();
      clearTimeout(timer);
    };
  }, [fade, scale, pulse, onFinish]);

  return (
    <LinearGradient
      colors={['#6956D8', '#7B69E6', '#36B8A5']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Animated.View style={[styles.center, { opacity: fade, transform: [{ scale }] }]}>
        <View style={styles.illustrationWrap}>
          <WellnessHeroIllustration width={220} height={160} />
        </View>
        <BrandLogo size={78} />
        <Text style={styles.title}>BurnoutRadar</Text>
        <Text style={styles.tagline}>Understand Your Energy. Protect Your Well-being.</Text>

        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <Animated.View key={i} style={[styles.dot, { opacity: pulse }]} />
          ))}
        </View>
      </Animated.View>
      <Text style={styles.footer}>Personal wellness self-monitoring • Not a medical tool</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  center: {
    alignItems: 'center',
  },
  illustrationWrap: {
    marginBottom: 10,
    opacity: 0.92,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 18,
    letterSpacing: -0.6,
  },
  tagline: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 300,
    lineHeight: 22,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 32,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  footer: {
    position: 'absolute',
    bottom: 34,
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
    textAlign: 'center',
  },
});
