import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, EmptyState, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { formatMinutesOfDay, weekdayIndexMon0 } from '@/domain/datetime';
import { describeWeekdays } from '@/domain/reminders';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';
import { useAppStore } from '@/store/app-store';

export default function RoutineScreen() {
  const router = useRouter();
  const theme = useTheme();
  const routine = useAppStore((state) => state.routine);
  const removeRoutineBlock = useAppStore((state) => state.removeRoutineBlock);

  const today = weekdayIndexMon0(new Date());
  const blocks = [...routine]
    .filter((block) => (block.weekdaysMask & (1 << today)) !== 0)
    .sort((a, b) => a.startMin - b.startMin);
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const current = blocks.find((block) => nowMin >= block.startMin && nowMin < block.endMin);

  return (
    <Screen
      title="Режим дня"
      subtitle={current ? `Сейчас: ${current.label}` : 'Расписание на сегодня'}
      withTabBar={false}
      headerRight={<Button label="Добавить" variant="ghost" size="sm" onPress={() => router.push(route('/routine-new'))} />}
    >
      {blocks.length === 0 ? (
        <EmptyState
          icon="🕘"
          title="Режим пока не собран"
          body="Сон, кормления, прогулки — по блокам с временем. Это не жёсткий график, а подсказка, что делать дальше."
          action={<Button label="Добавить блок" onPress={() => router.push(route('/routine-new'))} />}
        />
      ) : (
        <Card style={styles.card}>
          {blocks.map((block) => {
            const active = current?.id === block.id;
            return (
              <Pressable
                key={block.id}
                accessibilityRole="button"
                accessibilityLabel={`${block.label}: удалить`}
                onPress={() =>
                  Alert.alert(`Удалить «${block.label}»?`, 'Блок исчезнет из режима дня.', [
                    { text: 'Отмена', style: 'cancel' },
                    {
                      text: 'Удалить',
                      style: 'destructive',
                      onPress: () => removeRoutineBlock(block.id),
                    },
                  ])
                }
                style={[styles.row, { borderBottomColor: theme.border }]}
              >
                <View style={[styles.stripe, { backgroundColor: block.color ?? theme.primary }]} />
                <View style={styles.rowText}>
                  <Text variant="bodyBold" color={active ? 'primary' : 'text'}>
                    {block.label}
                  </Text>
                  <Text variant="small" color="textSecondary">
                    {formatMinutesOfDay(block.startMin)} — {formatMinutesOfDay(block.endMin)} ·{' '}
                    {describeWeekdays(block.weekdaysMask)}
                  </Text>
                </View>
                <Text variant="caption" color="textMuted">
                  удалить
                </Text>
              </Pressable>
            );
          })}
        </Card>
      )}

      <Text variant="caption" color="textMuted">
        Нажатие на блок удаляет его. Режим — подсказка под текущий ритм, его нормально пересобирать
        каждые пару недель.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: Spacing.one },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 56,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stripe: { width: 4, height: 32, borderRadius: 2 },
  rowText: { flex: 1, gap: 1 },
});
