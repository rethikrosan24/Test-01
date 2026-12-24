import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AssessmentCategory } from '../types';
import { CATEGORY_META } from '../constants/assessment';
import { useTheme } from '../context/ThemeContext';

interface CategoryBadgeProps {
  category: AssessmentCategory;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'sm' }: CategoryBadgeProps) {
  const { theme } = useTheme();
  const meta = CATEGORY_META[category];
  const bg = theme.isDark ? meta.bgDark : meta.bgLight;

  return (
    <View style={[styles.badge, { backgroundColor: bg }, size === 'md' && styles.md]}>
      <Ionicons
        name={meta.icon as keyof typeof Ionicons.glyphMap}
        size={size === 'md' ? 15 : 13}
        color={meta.color}
      />
      <Text
        style={[
          styles.text,
          { color: meta.color },
          size === 'md' && styles.mdText,
        ]}
      >
        {meta.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 5,
  },
  md: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  mdText: {
    fontSize: 13,
  },
});
