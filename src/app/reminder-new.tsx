import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip, TextField } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import type { EntryKind } from '@/db/types';
import { formatMinutesOfDay } from '@/domain/datetime';
import { EVERY_DAY_MASK, WEEKDAY_OPTIONS, maskForWeekday } from '@/domain/reminders';
import { useAppStore } from '@/store/app-store';

const KINDS: { key: EntryKind | 'custom'; label: string }[] = [
  { key: 'custom', label: 'Своё' },
  { key: 'feeding', label: 'Кормление' },
  { key: 'med', label: 'Лекарство' },
  { key: 'sleep', label: 'Сон' },
];

export default function ReminderNewScreen() {
  const router = useRouter();
  const addReminder = useAppStore((state) => state.addReminder);

  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<EntryKind | 'custom'>('custom');
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(0);
  const [mask, setMask] = useState(EVERY_DAY_MASK);
  const [saving, setSaving] = useState(false);

  const toggleWeekday = (weekday: number) => {
    setMask((current) => current ^ maskForWeekday(weekday));
  };

  const shiftTime = (delta: number) => {
    const total = (((hour * 60 + minute + delta) % 1440) + 1440) % 1440;
    setHour(Math.floor(total / 60));
    setMinute(total % 60);
  };

  const save = async () => {
    if (!title.trim() || mask === 0) return;
    setSaving(true);
    await addReminder({ title: title.trim(), kind, hour, minute, weekdaysMask: mask });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Напоминание"
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card>
        <TextField
          label="О чём напомнить"
          value={title}
          onChangeText={setTitle}
          placeholder="Витамин D"
        />
        <View style={styles.chips}>
          {KINDS.map((item) => (
            <Chip
              key={item.key}
              label={item.label}
              selected={kind === item.key}
              onPress={() => setKind(item.key)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <Text variant="caption" color="textSecondary">
          Время
        </Text>
        <View style={styles.timeRow}>
          <Button label="−15 мин" variant="secondary" size="sm" onPress={() => shiftTime(-15)} />
          <Text variant="title">{formatMinutesOfDay(hour * 60 + minute)}</Text>
          <Button label="+15 мин" variant="secondary" size="sm" onPress={() => shiftTime(15)} />
        </View>
        <View style={styles.timeRow}>
          <Button label="−1 час" variant="ghost" size="sm" onPress={() => shiftTime(-60)} />
          <Button label="+1 час" variant="ghost" size="sm" onPress={() => shiftTime(60)} />
        </View>
      </Card>

      <Card>
        <Text variant="caption" color="textSecondary">
          Дни недели
        </Text>
        <View style={styles.chips}>
          {WEEKDAY_OPTIONS.map((option) => (
            <Chip
              key={option.weekday}
              label={option.label}
              selected={(mask & option.mask) !== 0}
              onPress={() => toggleWeekday(option.weekday)}
            />
          ))}
        </View>
        <Button label="Каждый день" variant="ghost" size="sm" onPress={() => setMask(EVERY_DAY_MASK)} />
      </Card>

      <Button
        label="Сохранить напоминание"
        onPress={save}
        disabled={!title.trim() || mask === 0}
        loading={saving}
        fullWidth
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
});
