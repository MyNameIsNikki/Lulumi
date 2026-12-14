import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip, TextField } from '@/components/ui/fields';
import { Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { formatTime } from '@/domain/datetime';
import { nowMs } from '@/lib/clock';
import { useAppStore } from '@/store/app-store';

const ROUTES = [
  { value: 'oral' as const, label: 'Внутрь' },
  { value: 'rectal' as const, label: 'Ректально' },
  { value: 'topical' as const, label: 'Наружно' },
];

const SUGGESTIONS = ['Нурофен', 'Парацетамол', 'Витамин D', 'Пробиотик'];

export default function LogMedScreen() {
  const router = useRouter();
  const addEntry = useAppStore((state) => state.addEntry);

  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [route, setRoute] = useState<'oral' | 'rectal' | 'topical'>('oral');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [openedAt] = useState(() => nowMs());

  const canSave = name.trim().length > 0;

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    const at = nowMs();
    const doseValue = Number(dose.replace(',', '.'));
    await addEntry({
      kind: 'med',
      startedAt: at,
      endedAt: at,
      payload: {
        name: name.trim(),
        ...(Number.isFinite(doseValue) && doseValue > 0 ? { doseMg: doseValue } : {}),
        route,
      },
      note: note.trim() || null,
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Лекарство"
      subtitle={formatTime(openedAt)}
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <TextField
        label="Название"
        value={name}
        onChangeText={setName}
        placeholder="Например, Нурофен"
        autoCapitalize="words"
      />

      <View style={styles.chips}>
        {SUGGESTIONS.map((suggestion) => (
          <Chip
            key={suggestion}
            label={suggestion}
            selected={name === suggestion}
            onPress={() => setName(suggestion)}
          />
        ))}
      </View>

      <TextField
        label="Доза, мг или мл"
        hint="Можно оставить пустым, если дозу не фиксируете."
        value={dose}
        onChangeText={setDose}
        placeholder="Например, 2,5"
        keyboardType="decimal-pad"
      />

      <Text variant="small" color="textSecondary">
        Способ
      </Text>
      <View style={styles.chips}>
        {ROUTES.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={route === option.value}
            onPress={() => setRoute(option.value)}
          />
        ))}
      </View>

      <TextField
        label="Заметка"
        value={note}
        onChangeText={setNote}
        placeholder="Кто дал, реакция"
        multiline
      />

      <Button
        label="Сохранить"
        onPress={save}
        disabled={!canSave}
        loading={saving}
        fullWidth
      />

      <Text variant="caption" color="textMuted" center>
        Дозу и препарат назначает врач. Приложение только фиксирует, что уже дали.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
