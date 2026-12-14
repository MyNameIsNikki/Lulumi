import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip, Stepper, TextField } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import type { SleepQuality } from '@/db/types';
import { formatDuration, formatTime } from '@/domain/datetime';
import { useNow } from '@/hooks/use-now';
import { nowMs } from '@/lib/clock';
import { useAppStore } from '@/store/app-store';

const QUALITIES: { key: SleepQuality; label: string }[] = [
  { key: 'good', label: 'Хороший' },
  { key: 'ok', label: 'Нормальный' },
  { key: 'restless', label: 'Беспокойный' },
];

const LOCATIONS = [
  { key: 'crib', label: 'Кроватка' },
  { key: 'stroller', label: 'Коляска' },
  { key: 'parents', label: 'С родителями' },
] as const;

export default function LogSleepScreen() {
  const router = useRouter();
  const now = useNow(15_000);
  const entries = useAppStore((state) => state.entries);
  const addEntry = useAppStore((state) => state.addEntry);
  const stopTimer = useAppStore((state) => state.stopTimer);

  const [quality, setQuality] = useState<SleepQuality>('good');
  const [wakings, setWakings] = useState(0);
  const [location, setLocation] = useState<'crib' | 'stroller' | 'parents'>('crib');
  const [durationMin, setDurationMin] = useState(60);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const openSleep = entries.find((entry) => entry.kind === 'sleep' && entry.endedAt === null);

  const payload = { quality, nightWakings: wakings, location };

  const finishOpen = async () => {
    if (!openSleep) return;
    setSaving(true);
    await stopTimer(openSleep.id, nowMs());
    setSaving(false);
    router.back();
  };

  const startNow = async () => {
    setSaving(true);
    await addEntry({
      kind: 'sleep',
      startedAt: nowMs(),
      payload,
      note: note.trim() || null,
    });
    setSaving(false);
    router.back();
  };

  const savePast = async () => {
    setSaving(true);
    const endedAt = nowMs();
    await addEntry({
      kind: 'sleep',
      startedAt: endedAt - durationMin * 60_000,
      endedAt,
      payload,
      note: note.trim() || null,
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Сон"
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      {openSleep ? (
        <Card>
          <Text variant="heading">Сон идёт с {formatTime(openSleep.startedAt)}</Text>
          <Text variant="small" color="textSecondary">
            Уже {formatDuration(now - openSleep.startedAt)}. Закончите, когда малыш проснётся.
          </Text>
          <Button label="Закончить сон" onPress={finishOpen} loading={saving} />
        </Card>
      ) : null}

      <Card>
        <Text variant="small" color="textSecondary">
          Качество
        </Text>
        <View style={styles.chips}>
          {QUALITIES.map((item) => (
            <Chip
              key={item.key}
              label={item.label}
              selected={quality === item.key}
              onPress={() => setQuality(item.key)}
            />
          ))}
        </View>

        <Text variant="small" color="textSecondary">
          Ночные пробуждения
        </Text>
        <Stepper value={wakings} onChange={setWakings} step={1} min={0} max={15} suffix="раз" />

        <Text variant="small" color="textSecondary">
          Где спал
        </Text>
        <View style={styles.chips}>
          {LOCATIONS.map((item) => (
            <Chip
              key={item.key}
              label={item.label}
              selected={location === item.key}
              onPress={() => setLocation(item.key)}
            />
          ))}
        </View>
      </Card>

      <TextField
        label="Заметка"
        value={note}
        onChangeText={setNote}
        placeholder="Например: засыпал 20 минут, проснулся от шума"
        multiline
      />

      <Card>
        <Text variant="small" color="textSecondary">
          Сколько длился сон
        </Text>
        <Stepper value={durationMin} onChange={setDurationMin} step={15} min={5} max={720} suffix="мин" />
        <Button label="Записать прошедший сон" variant="secondary" onPress={savePast} loading={saving} />
      </Card>

      {!openSleep ? (
        <Button label="Уложить сейчас" onPress={startNow} loading={saving} fullWidth />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
