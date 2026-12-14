import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip, TextField } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { formatTime } from '@/domain/datetime';
import { useTheme } from '@/hooks/use-theme';
import { nowMs } from '@/lib/clock';
import { useAppStore } from '@/store/app-store';

const PRESETS = [36.6, 37.0, 37.5, 38.0, 38.5, 39.0];

function temperatureHint(value: number): string {
  if (value < 37.5) return 'В пределах обычной температуры тела.';
  if (value < 38.0) return 'Небольшое повышение. Наблюдайте за состоянием.';
  if (value < 39.0) return 'Лихорадка. Дайте воду и следите за самочувствием.';
  return 'Высокая температура. При плохом состоянии — к врачу.';
}

export default function LogTemperatureScreen() {
  const router = useRouter();
  const theme = useTheme();
  const addEntry = useAppStore((state) => state.addEntry);

  const [value, setValue] = useState(36.6);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [openedAt] = useState(() => nowMs());

  const round = (next: number) => Math.min(42, Math.max(34, Math.round(next * 10) / 10));

  const save = async () => {
    setSaving(true);
    const at = nowMs();
    await addEntry({
      kind: 'temperature',
      startedAt: at,
      endedAt: at,
      payload: { celsius: value },
      note: note.trim() || null,
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Температура"
      subtitle={formatTime(openedAt)}
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card style={styles.measure}>
        <View style={styles.stepperRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Минус 0,1 градуса"
            onPress={() => setValue((current) => round(current - 0.1))}
            style={({ pressed }) => [
              styles.stepButton,
              { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
            ]}
          >
            <Text variant="title">−</Text>
          </Pressable>

          <View style={styles.valueBlock}>
            <Text style={styles.value}>{value.toFixed(1)}</Text>
            <Text variant="small" color="textMuted">
              °C
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Плюс 0,1 градуса"
            onPress={() => setValue((current) => round(current + 0.1))}
            style={({ pressed }) => [
              styles.stepButton,
              { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
            ]}
          >
            <Text variant="title">+</Text>
          </Pressable>
        </View>
        <Text variant="small" color="textSecondary" center>
          {temperatureHint(value)}
        </Text>
      </Card>

      <View style={styles.chips}>
        {PRESETS.map((preset) => (
          <Chip
            key={preset}
            label={preset.toFixed(1)}
            selected={Math.abs(value - preset) < 0.05}
            onPress={() => setValue(preset)}
          />
        ))}
      </View>

      <TextField
        label="Заметка"
        value={note}
        onChangeText={setNote}
        placeholder="Где измеряли, чем сбивали"
        multiline
      />

      <Button label="Сохранить" onPress={save} loading={saving} fullWidth />

      <Text variant="caption" color="textMuted" center>
        Запись — для истории наблюдений, а не диагноз. Высокая температура у младенца до 3
        месяцев — повод связаться с врачом.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  measure: { gap: Spacing.three, alignItems: 'center' },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    gap: Spacing.three,
  },
  stepButton: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueBlock: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.one },
  value: { fontSize: 56, fontWeight: '600', fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
