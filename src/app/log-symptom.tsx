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

const SYMPTOMS = [
  'Насморк',
  'Кашель',
  'Сыпь',
  'Понос',
  'Рвота',
  'Запор',
  'Срыгивания',
  'Отказ от еды',
  'Вялость',
  'Беспокойство',
  'Боль',
  'Заложенность носа',
] as const;

export default function LogSymptomScreen() {
  const router = useRouter();
  const addEntry = useAppStore((state) => state.addEntry);

  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [openedAt] = useState(() => nowMs());

  const toggle = (symptom: string) => {
    setSelected((current) =>
      current.includes(symptom)
        ? current.filter((item) => item !== symptom)
        : [...current, symptom],
    );
  };

  const save = async () => {
    setSaving(true);
    const at = nowMs();
    await addEntry({
      kind: 'symptom',
      startedAt: at,
      endedAt: at,
      payload: { symptoms: selected },
      note: note.trim() || null,
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Самочувствие"
      subtitle={formatTime(openedAt)}
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Text variant="small" color="textSecondary">
        Что заметили? Можно выбрать несколько.
      </Text>

      <View style={styles.chips}>
        {SYMPTOMS.map((symptom) => (
          <Chip
            key={symptom}
            label={symptom}
            selected={selected.includes(symptom)}
            onPress={() => toggle(symptom)}
          />
        ))}
      </View>

      <TextField
        label="Заметка"
        value={note}
        onChangeText={setNote}
        placeholder="Как давно, насколько выражено"
        multiline
      />

      <Button
        label="Сохранить"
        onPress={save}
        disabled={selected.length === 0 && note.trim().length === 0}
        loading={saving}
        fullWidth
      />

      <Text variant="caption" color="textMuted" center>
        Тревожные признаки — высокая температура у младенца, отказ от питья, вялость,
        затруднённое дыхание — повод связаться с врачом сразу.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
