import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { getRiskLevel, getRiskMeta } from '../utils/scoringUtils';
import { useTheme } from '../context/ThemeContext';

interface RiskIndicatorProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  subtitle?: string;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function RiskIndicator({
  score,
  size = 148,
  strokeWidth = 13,
  showLabel = true,
  subtitle = '/ 100',
}: RiskIndicatorProps) {
  const { theme } = useTheme();
  const clamped = Math.min(100, Math.max(0, Math.round(score)));
  const level = getRiskLevel(clamped);
  const meta = getRiskMeta(level);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: clamped / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [clamped, progress]);

  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Defs>
          <SvgGradient id={`ring-${level}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={meta.color} />
            <Stop offset="100%" stopColor={theme.colors.primary} />
          </SvgGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.surfaceAlt}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#ring-${level})`}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.score, { color: theme.colors.text, fontSize: size * 0.24 }]}>
          {clamped}
        </Text>
        <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>{subtitle}</Text>
        {showLabel ? (
          <View
            style={[
              styles.pill,
              { backgroundColor: theme.isDark ? meta.bgDark : meta.bgLight },
            ]}
          >
            <Text style={[styles.pillText, { color: meta.color }]}>{meta.shortLabel}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  sub: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: -2,
  },
  pill: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
