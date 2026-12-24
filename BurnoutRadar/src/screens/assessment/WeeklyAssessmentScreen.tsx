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
import { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../context/ThemeContext';
import { useAssessments } from '../../context/AssessmentContext';
import {
  AppButton,
  AppCard,
  AppHeader,
  AppTextInput,
  ConfirmationDialog,
  ProgressBar,
  QuestionCard,
} from '../../components';
import {
  ASSESSMENT_QUESTIONS,
  CATEGORY_META,
  CATEGORY_ORDER,
  getScaleOptions,
} from '../../constants/assessment';

type Props = NativeStackScreenProps<RootStackParamList, 'WeeklyAssessment'>;

export function WeeklyAssessmentScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { draft, assessments, saveDraft, submitAssessment } = useAssessments();

  const total = ASSESSMENT_QUESTIONS.length;
  const [step, setStep] = useState<'questions' | 'reflection'>('questions');
  const [currentIndex, setCurrentIndex] = useState(draft?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, 1 | 2 | 3 | 4 | 5>>(
    draft?.answers ?? {}
  );
  const [workLifeBalance, setWorkLifeBalance] = useState<number>(draft?.workLifeBalance ?? 3);
  const [reflectionNote, setReflectionNote] = useState(draft?.reflectionNote ?? '');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  const safeIndex = Math.min(Math.max(currentIndex, 0), total - 1);
  const currentQuestion = ASSESSMENT_QUESTIONS[safeIndex];
  const answeredCount = Object.keys(answers).length;
  const completionPct = Math.round((answeredCount / total) * 100);

  useEffect(() => {
    if (draft && Object.keys(draft.answers).length > 0 && Object.keys(answers).length === 0) {
      setAnswers(draft.answers);
      setCurrentIndex(Math.min(draft.currentIndex, total - 1));
      setReflectionNote(draft.reflectionNote || '');
      setWorkLifeBalance(draft.workLifeBalance || 3);
    }
    // Only hydrate on initial mount when draft is present
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelect = (val: 1 | 2 | 3 | 4 | 5) => {
    setError('');
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }));
  };

  const handleClear = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const handleSaveExit = async () => {
    await saveDraft({
      currentIndex: safeIndex,
      answers,
      reflectionNote,
      workLifeBalance,
    });
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      navigation.goBack();
    }, 550);
  };

  const handleNext = () => {
    setError('');
    if (!answers[currentQuestion.id]) {
      setError('Please select a response to continue.');
      return;
    }
    if (safeIndex < total - 1) {
      setCurrentIndex(safeIndex + 1);
    } else {
      setStep('reflection');
    }
  };

  const handleBack = () => {
    setError('');
    if (step === 'reflection') {
      setStep('questions');
      return;
    }
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleSubmitConfirmed = async () => {
    setSubmitting(true);
    setError('');
    try {
      const previousAssessment = assessments[0];
      const record = await submitAssessment({
        answers,
        reflectionNote,
        workLifeBalance,
      });
      setConfirmOpen(false);
      navigation.replace('AssessmentResult', {
        assessment: record,
        previousAssessment,
      });
    } catch (err) {
      setConfirmOpen(false);
      setError(err instanceof Error ? err.message : 'Unable to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Weekly Assessment"
        subtitle={savedToast ? 'Draft saved!' : `${completionPct}% completed`}
        onBack={handleBack}
        rightElement={
          <Pressable
            onPress={handleSaveExit}
            style={[styles.savePill, { backgroundColor: theme.colors.primaryLight }]}
          >
            <Ionicons name="bookmark-outline" size={14} color={theme.colors.primary} />
            <Text style={[styles.savePillText, { color: theme.colors.primary }]}>Save</Text>
          </Pressable>
        }
      />

      {/* Category Progress Chips */}
      <View style={styles.catBar}>
        {CATEGORY_ORDER.map((cat) => {
          const meta = CATEGORY_META[cat];
          const qs = ASSESSMENT_QUESTIONS.filter((q) => q.category === cat);
          const done = qs.filter((q) => answers[q.id]).length;
          const isActive = step === 'questions' && currentQuestion.category === cat;
          return (
            <View key={cat} style={styles.catCell}>
              <Text
                style={[
                  styles.catLabel,
                  { color: isActive ? meta.color : theme.colors.textSecondary },
                ]}
                numberOfLines={1}
              >
                {meta.shortLabel} {done}/{qs.length}
              </Text>
              <ProgressBar
                value={(done / qs.length) * 100}
                color={meta.color}
                height={5}
              />
            </View>
          );
        })}
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 'questions' ? (
            <QuestionCard
              question={currentQuestion}
              options={getScaleOptions(currentQuestion)}
              selectedValue={answers[currentQuestion.id]}
              onSelect={handleSelect}
              onClear={handleClear}
              questionNumber={safeIndex + 1}
              totalQuestions={total}
            />
          ) : (
            <AppCard padding={20}>
              <View style={styles.reflectionHeader}>
                <View style={[styles.reflectionIcon, { backgroundColor: theme.colors.accentLight }]}>
                  <Ionicons name="sparkles-outline" size={24} color={theme.colors.accent} />
                </View>
                <Text style={[styles.reflectionTitle, { color: theme.colors.text }]}>
                  One Quick Reflection
                </Text>
                <Text style={[styles.reflectionSub, { color: theme.colors.textSecondary }]}>
                  Optional bonus context before we calculate your weekly indicator.
                </Text>
              </View>

              <Text style={[styles.subLabel, { color: theme.colors.text }]}>
                Work-Life Balance Feeling (1–5)
              </Text>
              <View style={styles.wlbRow}>
                {[1, 2, 3, 4, 5].map((num) => {
                  const active = workLifeBalance === num;
                  return (
                    <Pressable
                      key={num}
                      onPress={() => setWorkLifeBalance(num)}
                      style={[
                        styles.wlbBtn,
                        {
                          backgroundColor: active
                            ? theme.colors.primary
                            : theme.colors.surfaceAlt,
                          borderColor: active ? theme.colors.primary : theme.colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? '#FFFFFF' : theme.colors.text,
                          fontSize: 16,
                          fontWeight: '700',
                        }}
                      >
                        {num}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.wlbCaptions}>
                <Text style={[styles.tinyCap, { color: theme.colors.textSecondary }]}>
                  Out of balance
                </Text>
                <Text style={[styles.tinyCap, { color: theme.colors.textSecondary }]}>
                  Well balanced
                </Text>
              </View>

              <AppTextInput
                label="What helped you feel better this week? (optional)"
                placeholder="e.g., Afternoon walks, logging off on time, catching up on sleep..."
                multiline
                value={reflectionNote}
                onChangeText={setReflectionNote}
                containerStyle={{ marginTop: 18 }}
              />
            </AppCard>
          )}

          {error ? (
            <View style={[styles.errBox, { backgroundColor: theme.colors.dangerBg }]}>
              <Ionicons name="alert-circle-outline" size={17} color={theme.colors.danger} />
              <Text style={[styles.errText, { color: theme.colors.danger }]}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.navBtns}>
            <AppButton
              title="Back"
              onPress={handleBack}
              variant="secondary"
              icon="arrow-back-outline"
              style={styles.flex}
            />
            {step === 'questions' ? (
              <AppButton
                title={safeIndex === total - 1 ? 'Review' : 'Next'}
                onPress={handleNext}
                icon="arrow-forward-outline"
                style={styles.flex}
              />
            ) : (
              <AppButton
                title="Submit"
                onPress={() => {
                  const missing = ASSESSMENT_QUESTIONS.filter((q) => !answers[q.id]);
                  if (missing.length > 0) {
                    setError(`Please answer all questions (${missing.length} remaining).`);
                    return;
                  }
                  setConfirmOpen(true);
                }}
                variant="teal"
                icon="checkmark-circle-outline"
                style={styles.flex}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmationDialog
        visible={confirmOpen}
        title="Submit Weekly Check-in?"
        message="We’ll calculate your 4-factor wellness indicator and refresh your top boundary-setting suggestions."
        confirmText="Submit"
        cancelText="Keep Editing"
        loading={submitting}
        onConfirm={handleSubmitConfirmed}
        onCancel={() => setConfirmOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  savePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  savePillText: { fontSize: 12, fontWeight: '700' },
  catBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 18,
    paddingBottom: 14,
  },
  catCell: { flex: 1, gap: 5 },
  catLabel: { fontSize: 10, fontWeight: '700' },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  reflectionHeader: { alignItems: 'center', marginBottom: 18 },
  reflectionIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  reflectionTitle: { fontSize: 20, fontWeight: '700' },
  reflectionSub: { fontSize: 13, textAlign: 'center', marginTop: 4, lineHeight: 19 },
  subLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  wlbRow: { flexDirection: 'row', gap: 10 },
  wlbBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wlbCaptions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  tinyCap: { fontSize: 11 },
  errBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginTop: 14,
  },
  errText: { fontSize: 13, fontWeight: '500', flex: 1 },
  navBtns: { flexDirection: 'row', gap: 12, marginTop: 18 },
});
