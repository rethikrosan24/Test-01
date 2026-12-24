import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ProgressBarProps {
  value: number; // 0..100
  color?: string;
  trackColor?: string;
  height?: number;
  label?: string;
  showPercent?: boolean;
  style?: ViewStyle;
}

export function ProgressBar({
  value,
  color,
  trackColor,
  height = 8,
  label,
  showPercent = false,
  style,
}: ProgressBarProps) {
  const { theme } = useTheme();
  const clamped = Math.min(100, Math.max(0, value));
  const fill = color || theme.colors.primary;
  const track = trackColor || theme.colors.surfaceAlt;

  return (
    <View style={style}>
      {label || showPercent ? (
        <View style={styles.header}>
          {label ? (
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
          ) : (
            <View />
          )}
          {showPercent ? (
            <Text style={[styles.percent, { color: fill }]}>{Math.round(clamped)}%</Text>
          ) : null}
        </View>
      ) : null}
      <View
        style={[
          styles.track,
          { height, backgroundColor: track, borderRadius: height },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              height,
              backgroundColor: fill,
              borderRadius: height,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
  percent: {
    fontSize: 12,
    fontWeight: '700',
  },
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {},
});
