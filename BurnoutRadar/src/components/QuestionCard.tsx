import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AssessmentQuestion, ScaleOption } from '../types';
import { CATEGORY_META } from '../constants/assessment';
import { useTheme } from '../context/ThemeContext';
import { CategoryBadge } from './CategoryBadge';

interface QuestionCardProps {
  question: AssessmentQuestion;
  options: ScaleOption[];
  selectedValue?: 1 | 2 | 3 | 4 | 5;
  onSelect: (value: 1 | 2 | 3 | 4 | 5) => void;
  onClear?: () => void;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionCard({
  question,
  options,
  selectedValue,
  onSelect,
  onClear,
  questionNumber,
  totalQuestions,
}: QuestionCardProps) {
  const { theme } = useTheme();
  const meta = CATEGORY_META[question.category];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          shadowColor: theme.colors.shadow,
        },
        theme.shadows.soft,
      ]}
    >
      <View style={styles.topRow}>
        <CategoryBadge category={question.category} size="md" />
        <Text style={[styles.counter, { color: theme.colors.textSecondary }]}>
          Question {questionNumber} of {totalQuestions}
        </Text>
      </View>

      <Text style={[styles.questionText, { color: theme.colors.text }]}>{question.text}</Text>
      <Text style={[styles.helper, { color: theme.colors.textSecondary }]}>
        {question.helperText}
      </Text>

      <View style={styles.options}>
        {options.map((option) => {
          const isSelected = selectedValue === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onSelect(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: isSelected
                    ? theme.isDark
                      ? meta.bgDark
                      : meta.bgLight
                    : theme.colors.inputBg,
                  borderColor: isSelected ? meta.color : theme.colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.valueBubble,
                  {
                    backgroundColor: isSelected ? meta.color : theme.colors.surfaceAlt,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.valueText,
                    { color: isSelected ? '#FFFFFF' : theme.colors.textSecondary },
                  ]}
                >
                  {option.value}
                </Text>
              </View>
              <Text
                style={[
                  styles.optionLabel,
                  {
                    color: isSelected ? theme.colors.text : theme.colors.textSecondary,
                    fontWeight: isSelected ? '700' : '500',
                  },
                ]}
              >
                {option.label}
              </Text>
              {isSelected ? (
                <Ionicons name="checkmark-circle" size={22} color={meta.color} />
              ) : (
                <View style={[styles.emptyRadio, { borderColor: theme.colors.border }]} />
              )}
            </Pressable>
          );
        })}
      </View>

      {selectedValue && onClear ? (
        <Pressable onPress={onClear} style={styles.clearBtn} hitSlop={8}>
          <Ionicons name="refresh-outline" size={15} color={theme.colors.textSecondary} />
          <Text style={[styles.clearText, { color: theme.colors.textSecondary }]}>
            Clear selection
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  counter: {
    fontSize: 12,
    fontWeight: '600',
  },
  questionText: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  helper: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 18,
  },
  options: {
    gap: 10,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  valueBubble: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  valueText: {
    fontSize: 13,
    fontWeight: '700',
  },
  optionLabel: {
    flex: 1,
    fontSize: 15,
  },
  emptyRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: 14,
    gap: 4,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
