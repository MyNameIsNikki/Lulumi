import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/fields';
import { Card, EmptyState, ListRow, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { formatDayLabel, formatDuration, formatTime } from '@/domain/datetime';
import { entryDuration, entryKindLabel, entrySummary, isEntryRunning } from '@/domain/entries';
import { useAppStore } from '@/store/app-store';

export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const entry = useAppStore((state) => state.entries.find((item) => item.id === id));
  const editEntry = useAppStore((state) => state.editEntry);
  const removeEntry = useAppStore((state) => state.removeEntry);
  const stopTimer = useAppStore((state) => state.stopTimer);

  const [note, setNote] = useState(entry?.note ?? '');
  const [saving, setSaving] = useState(false);

  if (!entry) {
    return (
      <Screen withTabBar={false} title="Запись">
        <EmptyState icon="🧐" title="Запись не найдена" body="Возможно, она уже удалена." />
      </Screen>
    );
  }

  const running = isEntryRunning(entry);
  const duration = entryDuration(entry);

  const saveNote = async () => {
    setSaving(true);
    await editEntry(entry.id, { note: note.trim() || null });
    setSaving(false);
  };

  const confirmDelete = () => {
    Alert.alert('Удалить запись?', 'Это действие нельзя отменить.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          await removeEntry(entry.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <Screen
      title={entryKindLabel(entry.kind)}
      subtitle={formatDayLabel(entry.startedAt)}
      withTabBar={false}
      headerRight={<Button label="Готово" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card>
        <Text variant="heading">{entrySummary(entry)}</Text>
        <View>
          <Text variant="small" color="textSecondary">
            Начало: {formatTime(entry.startedAt)}
            {entry.endedAt ? ` · Конец: ${formatTime(entry.endedAt)}` : ' · идёт сейчас'}
          </Text>
          {duration !== null ? (
            <Text variant="small" color="textSecondary">
              Длительность: {formatDuration(duration)}
            </Text>
          ) : null}
        </View>
        {running ? <Button label="Закончить сейчас" onPress={() => stopTimer(entry.id)} /> : null}
      </Card>

      <TextField
        label="Заметка"
        value={note}
        onChangeText={setNote}
        placeholder="Что важно помнить об этой записи"
        multiline
      />
      <Button
        label="Сохранить заметку"
        variant="secondary"
        onPress={saveNote}
        loading={saving}
        disabled={note === (entry.note ?? '')}
      />

      <Card>
        <ListRow title="Удалить запись" destructive onPress={confirmDelete} />
      </Card>
    </Screen>
  );
}
