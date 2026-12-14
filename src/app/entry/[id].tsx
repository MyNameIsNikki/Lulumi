import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip, TextField } from '@/components/ui/fields';
import { Card, EmptyState, ListRow, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { formatDayLabel, formatDuration, formatTime } from '@/domain/datetime';
import { entryKindLabel, entrySummary, isEntryRunning } from '@/domain/entries';
import { useAppStore } from '@/store/app-store';

const SHIFTS = [-30, -5, 5, 30];
const MINUTE = 60_000;

export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const entry = useAppStore((state) => state.entries.find((item) => item.id === id));
  const editEntry = useAppStore((state) => state.editEntry);
  const removeEntry = useAppStore((state) => state.removeEntry);
  const stopTimer = useAppStore((state) => state.stopTimer);

  const [note, setNote] = useState(entry?.note ?? '');
  const [startedAt, setStartedAt] = useState(entry?.startedAt ?? 0);
  const [endedAt, setEndedAt] = useState<number | null>(entry?.endedAt ?? null);
  const [saving, setSaving] = useState(false);
  const [savingTime, setSavingTime] = useState(false);

  if (!entry) {
    return (
      <Screen withTabBar={false} title="Запись">
        <EmptyState icon="🧐" title="Запись не найдена" body="Возможно, она уже удалена." />
      </Screen>
    );
  }

  const running = isEntryRunning(entry);
  const duration = endedAt !== null ? endedAt - startedAt : null;
  const timeChanged = startedAt !== entry.startedAt || endedAt !== entry.endedAt;

  const saveNote = async () => {
    setSaving(true);
    await editEntry(entry.id, { note: note.trim() || null });
    setSaving(false);
  };

  const saveTime = async () => {
    setSavingTime(true);
    await editEntry(entry.id, { startedAt, endedAt });
    setSavingTime(false);
  };

  const shiftStart = (minutes: number) => {
    const next = startedAt + minutes * MINUTE;
    setStartedAt(next);
    if (endedAt !== null && endedAt <= next) setEndedAt(next + MINUTE);
  };

  const shiftEnd = (minutes: number) => {
    if (endedAt === null) return;
    const next = endedAt + minutes * MINUTE;
    setEndedAt(next <= startedAt ? startedAt + MINUTE : next);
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
      subtitle={formatDayLabel(startedAt)}
      withTabBar={false}
      headerRight={<Button label="Готово" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card>
        <Text variant="heading">{entrySummary(entry)}</Text>
        <Text variant="small" color="textSecondary">
          {formatTime(startedAt)}
          {endedAt ? ` — ${formatTime(endedAt)}` : ' · идёт сейчас'}
          {duration !== null ? ` · ${formatDuration(duration)}` : ''}
        </Text>
        {running ? <Button label="Закончить сейчас" onPress={() => stopTimer(entry.id)} /> : null}
      </Card>

      <Card>
        <Text variant="small" color="textSecondary">
          Начало
        </Text>
        <View style={styles.shiftRow}>
          {SHIFTS.map((minutes) => (
            <Chip
              key={`start-${minutes}`}
              label={minutes > 0 ? `+${minutes} мин` : `${minutes} мин`}
              onPress={() => shiftStart(minutes)}
            />
          ))}
        </View>
        {endedAt !== null ? (
          <>
            <Text variant="small" color="textSecondary" style={styles.label}>
              Конец
            </Text>
            <View style={styles.shiftRow}>
              {SHIFTS.map((minutes) => (
                <Chip
                  key={`end-${minutes}`}
                  label={minutes > 0 ? `+${minutes} мин` : `${minutes} мин`}
                  onPress={() => shiftEnd(minutes)}
                />
              ))}
            </View>
          </>
        ) : null}
        <Button
          label="Сохранить время"
          variant="secondary"
          size="sm"
          onPress={saveTime}
          loading={savingTime}
          disabled={!timeChanged}
        />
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

const styles = StyleSheet.create({
  shiftRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  label: { marginTop: Spacing.three },
});
