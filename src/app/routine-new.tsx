import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip, Stepper, TextField } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { formatMinutesOfDay } from '@/domain/datetime';
import { EVERY_DAY_MASK, WEEKDAY_OPTIONS, maskForWeekday } from '@/domain/reminders';
import { useAppStore } from '@/store/app-store';

export default function RoutineNewScreen() {
  const router = useRouter();
  const addRoutineBlock = useAppStore((state) => state.addRoutineBlock);

  const [label, setLabel] = useState('');
  const [startHour, setStartHour] = useState(9);
  const [startMinute, setStartMinute] = useState(0);
  const [duration, setDuration] = useState(60);
  const [mask, setMask] = useState(EVERY_DAY_MASK);
  const [saving, setSaving] = useState(false);

  const startMin = startHour * 60 + startMinute;
  const endMin = (startMin + duration) % 1440;

  const shiftStart = (delta: number) => {
    const total = (((startMin + delta) % 1440) + 1440) % 1440;
    setStartHour(Math.floor(total / 60));
    setStartMinute(total % 60);
  };

  const save = async () => {
    if (!label.trim() || mask === 0) return;
    setSaving(true);
    await addRoutineBlock({
      label: label.trim(),
      startMin,
      endMin,
      weekdaysMask: mask,
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Блок режима"
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card>
        <TextField
          label="Что происходит"
          value={label}
          onChangeText={setLabel}
          placeholder="Дневной сон"
        />
      </Card>

      <Card>
        <Text variant="caption" color="textSecondary">
          Начало
        </Text>
        <View style={styles.timeRow}>
          <Button label="−15" variant="secondary" size="sm" onPress={() => shiftStart(-15)} />
          <Text variant="title">{formatMinutesOfDay(startMin)}</Text>
          <Button label="+15" variant="secondary" size="sm" onPress={() => shiftStart(15)} />
        </View>
        <Text variant="caption" color="textSecondary">
          Длительность
        </Text>
        <Stepper value={duration} onChange={setDuration} step={15} min={15} max={720} suffix="мин" />
        <Text variant="small" color="textSecondary">
          Закончится около {formatMinutesOfDay(endMin)}
        </Text>
      </Card>

      <Card>
        <Text variant="caption" color="textSecondary">
          Дни
        </Text>
        <View style={styles.chips}>
          {WEEKDAY_OPTIONS.map((option) => (
            <Chip
              key={option.weekday}
              label={option.label}
              selected={(mask & option.mask) !== 0}
              onPress={() => setMask((current) => current ^ maskForWeekday(option.weekday))}
            />
          ))}
        </View>
      </Card>

      <Button
        label="Добавить в режим"
        onPress={save}
        disabled={!label.trim() || mask === 0}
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
