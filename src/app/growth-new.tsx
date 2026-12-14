import { useRouter } from 'expo-router';
import { useState } from 'react';

import { DateInput } from '@/components/date-input';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { parseDateOnly, toDateOnly } from '@/domain/datetime';
import type { EntryPayload } from '@/db/types';
import { useAppStore } from '@/store/app-store';

export default function GrowthNewScreen() {
  const router = useRouter();
  const addEntry = useAppStore((state) => state.addEntry);

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [head, setHead] = useState('');
  const [date, setDate] = useState<string | null>(toDateOnly());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const parsed = {
    weightKg: Number(weight.replace(',', '.')) || undefined,
    heightCm: Number(height.replace(',', '.')) || undefined,
    headCm: Number(head.replace(',', '.')) || undefined,
  };
  const hasValue = Boolean(parsed.weightKg || parsed.heightCm || parsed.headCm);

  const save = async () => {
    if (!hasValue) return;
    setSaving(true);

    const payload: EntryPayload = {
      ...(parsed.weightKg ? { weightKg: parsed.weightKg } : {}),
      ...(parsed.heightCm ? { heightCm: parsed.heightCm } : {}),
      ...(parsed.headCm ? { headCm: parsed.headCm } : {}),
    };

    const day = date ? parseDateOnly(date) : new Date();
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12, 0, 0).getTime();

    await addEntry({
      kind: 'growth',
      startedAt: at,
      endedAt: at,
      payload,
      note: note.trim() || null,
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Измерение"
      subtitle="Данные можно вносить с точностью до грамма"
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card>
        <TextField
          label="Вес, кг"
          value={weight}
          onChangeText={setWeight}
          placeholder="6.8"
          keyboardType="decimal-pad"
        />
        <TextField
          label="Рост, см"
          value={height}
          onChangeText={setHeight}
          placeholder="65"
          keyboardType="decimal-pad"
        />
        <TextField
          label="Окружность головы, см"
          value={head}
          onChangeText={setHead}
          placeholder="42"
          keyboardType="decimal-pad"
        />
      </Card>

      <Card>
        <Text variant="small" color="textSecondary">
          Дата измерения
        </Text>
        <DateInput value={date} onChange={setDate} />
      </Card>

      <TextField label="Заметка" value={note} onChangeText={setNote} placeholder="Например: весы в поликлинике" />

      <Button
        label="Сохранить измерение"
        onPress={save}
        disabled={!hasValue}
        loading={saving}
        fullWidth
      />
    </Screen>
  );
}
