import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
  CustomModal,
  EmptyState,
} from '../../components';
import { JournalEntry } from '../../types';
import { formatReadableDate } from '../../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'Journal'>;

export function JournalScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { journal, saveJournalEntry, deleteJournalEntry } = useAssessments();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState<JournalEntry | null>(null);

  const openNew = () => {
    setEditingId(undefined);
    setTitle('');
    setContent('');
    setError('');
    setEditorOpen(true);
  };

  const openEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setError('');
    setEditorOpen(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      setError('Please enter both a title and a reflection.');
      return;
    }
    await saveJournalEntry({ id: editingId, title, content });
    setEditorOpen(false);
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    await deleteJournalEntry(pendingDelete.id);
    setPendingDelete(null);
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="Private Journal"
        subtitle="Never included in shared reports"
        onBack={() => navigation.goBack()}
        rightIcon="add"
        onRightPress={openNew}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.privacyBanner, { backgroundColor: theme.colors.primaryLight }]}>
          <Ionicons name="lock-closed" size={16} color={theme.colors.primary} />
          <Text style={[styles.privacyText, { color: theme.colors.primary }]}>
            Your journal entries stay strictly private and are excluded from PDF exports by default.
          </Text>
        </View>

        {journal.length === 0 ? (
          <EmptyState
            icon="book-outline"
            title="Start your private journal"
            description="Write down thoughts, small wins, or things you want to let go of this week."
            actionLabel="Write First Entry"
            onAction={openNew}
          />
        ) : (
          <View style={{ gap: 12 }}>
            {journal.map((entry) => (
              <AppCard key={entry.id} padding={16} onPress={() => openEdit(entry)}>
                <View style={styles.topRow}>
                  <Text style={[styles.date, { color: theme.colors.textSecondary }]}>
                    {formatReadableDate(entry.updatedAt)}
                  </Text>
                  <View style={styles.actions}>
                    <Pressable onPress={() => openEdit(entry)} hitSlop={8}>
                      <Ionicons name="create-outline" size={18} color={theme.colors.primary} />
                    </Pressable>
                    <Pressable onPress={() => setPendingDelete(entry)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
                    </Pressable>
                  </View>
                </View>
                <Text style={[styles.entryTitle, { color: theme.colors.text }]}>
                  {entry.title}
                </Text>
                <Text
                  style={[styles.entryContent, { color: theme.colors.textSecondary }]}
                  numberOfLines={4}
                >
                  {entry.content}
                </Text>
              </AppCard>
            ))}
          </View>
        )}
      </ScrollView>

      <CustomModal
        visible={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? 'Edit Reflection' : 'New Reflection'}
        subtitle="Only visible to you"
      >
        <AppTextInput
          label="Title"
          placeholder="e.g., Mid-week pause"
          value={title}
          onChangeText={setTitle}
        />
        <AppTextInput
          label="Reflection"
          placeholder="Write freely..."
          multiline
          value={content}
          onChangeText={setContent}
          style={{ minHeight: 130 }}
        />
        {error ? (
          <Text style={{ color: theme.colors.danger, fontSize: 12, marginBottom: 10 }}>
            {error}
          </Text>
        ) : null}
        <AppButton title={editingId ? 'Update Entry' : 'Save Entry'} onPress={handleSave} />
      </CustomModal>

      <ConfirmationDialog
        visible={Boolean(pendingDelete)}
        title="Delete Journal Entry?"
        message="This private reflection will be permanently removed."
        confirmText="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  privacyText: { flex: 1, fontSize: 12, fontWeight: '600', lineHeight: 17 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 14 },
  entryTitle: { fontSize: 16, fontWeight: '700', marginTop: 6 },
  entryContent: { fontSize: 14, lineHeight: 20, marginTop: 4 },
});
