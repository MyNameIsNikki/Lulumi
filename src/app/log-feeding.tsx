import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip, TextField } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import type { BottleContent, BreastSide, FeedingMethod } from '@/db/types';
import { nowMs } from '@/lib/clock';
import { useAppStore } from '@/store/app-store';

const METHODS: { key: FeedingMethod; label: string }[] = [
  { key: 'breast', label: 'Грудь' },
  { key: 'bottle', label: 'Бутылочка' },
  { key: 'solid', label: 'Прикорм' },
];

const SIDES: { key: BreastSide; label: string }[] = [
  { key: 'left', label: 'Левая' },
  { key: 'right', label: 'Правая' },
  { key: 'both', label: 'Обе' },
];

const CONTENTS: { key: BottleContent; label: string }[] = [
  { key: 'formula', label: 'Смесь' },
  { key: 'breastmilk', label: 'Сцеженное молоко' },
];

export default function LogFeedingScreen() {
  const router = useRouter();
  const addEntry = useAppStore((state) => state.addEntry);

  const [method, setMethod] = useState<FeedingMethod>('breast');
  const [side, setSide] = useState<BreastSide>('left');
  const [content, setContent] = useState<BottleContent>('formula');
  const [volume, setVolume] = useState(120);
  const [foods, setFoods] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const close = () => router.back();

  const saveNow = async () => {
    setSaving(true);
    const formNote = note.trim() || undefined;
    const payload =
      method === 'breast'
        ? { method: 'breast' as const, side }
        : method === 'bottle'
          ? { method: 'bottle' as const, content, volumeMl: volume }
          : {
              method: 'solid' as const,
              foods: foods
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean),
            };

    await addEntry({
      kind: 'feeding',
      startedAt: nowMs(),
      endedAt: nowMs(),
      payload,
      note: formNote ?? null,
    });
    setSaving(false);
    close();
  };

  const startTimer = async () => {
    setSaving(true);
    await addEntry({
      kind: 'feeding',
      startedAt: nowMs(),
      payload: { method: 'breast', side },
      note: note.trim() || null,
    });
    setSaving(false);
    close();
  };

  return (
    <Screen
      title="Кормление"
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={close} />}
    >
      <View style={styles.chips}>
        {METHODS.map((item) => (
          <Chip
            key={item.key}
            label={item.label}
            selected={method === item.key}
            onPress={() => setMethod(item.key)}
          />
        ))}
      </View>

      {method === 'breast' ? (
        <Card>
          <View style={styles.chips}>
            {SIDES.map((item) => (
              <Chip
                key={item.key}
                label={item.label}
                selected={side === item.key}
                onPress={() => setSide(item.key)}
              />
            ))}
          </View>
          <Button label="Начать таймер" onPress={startTimer} loading={saving} />
          <Button
            label="Сохранить по факту"
            variant="secondary"
            onPress={saveNow}
            disabled={saving}
          />
          <Text variant="caption" color="textMuted">
            Таймер продолжит идти, даже если закрыть приложение: кнопка «Закончить» появится на
            «Сегодня».
          </Text>
        </Card>
      ) : null}

      {method === 'bottle' ? (
        <Card>
          <View style={styles.chips}>
            {CONTENTS.map((item) => (
              <Chip
                key={item.key}
                label={item.label}
                selected={content === item.key}
                onPress={() => setContent(item.key)}
              />
            ))}
          </View>
          <VolumeField value={volume} onChange={setVolume} />
        </Card>
      ) : null}

      {method === 'solid' ? (
        <Card>
          <TextField
            label="Что ел"
            value={foods}
            onChangeText={setFoods}
            placeholder="Кабачок, каша, банан"
            hint="Через запятую — потом проще замечать реакции"
          />
        </Card>
      ) : null}

      <TextField
        label="Заметка"
        value={note}
        onChangeText={setNote}
        placeholder="Например: срыгивал, много воздуха"
        multiline
      />

      {method !== 'breast' ? (
        <Button label="Сохранить кормление" onPress={saveNow} loading={saving} fullWidth />
      ) : null}
    </Screen>
  );
}

function VolumeField({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <View style={styles.volume}>
      <Button label="−" variant="secondary" size="sm" onPress={() => onChange(Math.max(0, value - 10))} />
      <View style={styles.volumeValue}>
        <TextField
          label="Объём, мл"
          value={String(value)}
          onChangeText={(text) => onChange(Number(text.replace(/[^0-9]/g, '')) || 0)}
          keyboardType="number-pad"
        />
      </View>
      <Button label="+" variant="secondary" size="sm" onPress={() => onChange(value + 10)} />
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  volume: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.two },
  volumeValue: { flex: 1 },
});
