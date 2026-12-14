import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { TextField, Toggle } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import type { DiaperKind } from '@/db/types';
import { useTheme } from '@/hooks/use-theme';
import { nowMs } from '@/lib/clock';
import { useAppStore } from '@/store/app-store';

const OPTIONS: { kind: DiaperKind; icon: string; title: string; hint: string }[] = [
  { kind: 'wet', icon: '💧', title: 'Мокрый', hint: 'Только пописал' },
  { kind: 'dirty', icon: '💩', title: 'Грязный', hint: 'Без мочи' },
  { kind: 'mixed', icon: '💧💩', title: 'Смешанный', hint: 'И то и другое' },
];

export default function LogDiaperScreen() {
  const router = useRouter();
  const theme = useTheme();
  const addEntry = useAppStore((state) => state.addEntry);

  const [note, setNote] = useState('');
  const [leak, setLeak] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async (kind: DiaperKind) => {
    setSaving(true);
    await addEntry({
      kind: 'diaper',
      startedAt: nowMs(),
      endedAt: nowMs(),
      payload: { diaper: kind, leak },
      note: note.trim() || null,
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Подгузник"
      subtitle="Один тап — и запись готова"
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <View style={styles.options}>
        {OPTIONS.map((option) => (
          <Pressable
            key={option.kind}
            accessibilityRole="button"
            disabled={saving}
            onPress={() => save(option.kind)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: pressed ? theme.backgroundSelected : theme.surface,
                borderColor: theme.border,
                opacity: saving ? 0.6 : 1,
              },
            ]}
          >
            <Text style={styles.icon}>{option.icon}</Text>
            <View style={styles.optionText}>
              <Text variant="bodyBold">{option.title}</Text>
              <Text variant="small" color="textSecondary">
                {option.hint}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Card>
        <Toggle value={leak} onChange={setLeak} label="Протёк" />
        <TextField
          label="Заметка"
          value={note}
          onChangeText={setNote}
          placeholder="Например: зеленоватый стул"
        />
        <Text variant="caption" color="textMuted">
          Отметки о стуле помогают педиатру, если что-то беспокоит. Тревожные изменения — повод
          задать вопрос врачу, а не ставить диагноз в приложении.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  options: { flexDirection: 'row', gap: Spacing.two },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    minHeight: 128,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  icon: { fontSize: 30 },
  optionText: { alignItems: 'center', gap: 1 },
});
