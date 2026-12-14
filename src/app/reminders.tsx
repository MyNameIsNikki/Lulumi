import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/fields';
import { Card, EmptyState, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { formatDayLabel, formatMinutesOfDay } from '@/domain/datetime';
import { describeWeekdays, nextOccurrence } from '@/domain/reminders';
import { useNow } from '@/hooks/use-now';
import { route } from '@/lib/navigation';
import { useAppStore } from '@/store/app-store';

export default function RemindersScreen() {
  const router = useRouter();
  const now = useNow(60_000);
  const reminders = useAppStore((state) => state.reminders);
  const setReminderEnabled = useAppStore((state) => state.setReminderEnabled);
  const removeReminder = useAppStore((state) => state.removeReminder);

  return (
    <Screen
      title="Напоминания"
      subtitle="Локальные пуши: работают без интернета"
      withTabBar={false}
      headerRight={<Button label="Добавить" variant="ghost" size="sm" onPress={() => router.push(route('/reminder-new'))} />}
    >
      {reminders.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="Пока тихо"
          body="Напоминания помогают не пропустить витамин D, лекарство или кормление по расписанию."
          action={<Button label="Создать напоминание" onPress={() => router.push(route('/reminder-new'))} />}
        />
      ) : (
        <Card style={styles.card}>
          {reminders.map((reminder) => {
            const next = nextOccurrence(reminder, new Date(now));
            return (
              <View key={reminder.id} style={styles.row}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Изменить ${reminder.title}`}
                  style={styles.rowText}
                  onPress={() => router.push(route(`/reminder-new?id=${reminder.id}`))}
                >
                  <Text variant="bodyBold">{reminder.title}</Text>
                  <Text variant="small" color="textSecondary">
                    {formatMinutesOfDay(reminder.hour * 60 + reminder.minute)} ·{' '}
                    {describeWeekdays(reminder.weekdaysMask)}
                  </Text>
                  <Text variant="caption" color="textMuted">
                    {reminder.enabled && next
                      ? `Следующее: ${formatDayLabel(next)} в ${formatMinutesOfDay(next.getHours() * 60 + next.getMinutes())}`
                      : 'Выключено'}
                  </Text>
                </Pressable>
                <View style={styles.rowActions}>
                  <Toggle
                    value={reminder.enabled}
                    onChange={(enabled) => setReminderEnabled(reminder.id, enabled)}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Удалить ${reminder.title}`}
                    onPress={() => removeReminder(reminder.id)}
                  >
                    <Text variant="caption" color="danger">
                      Удалить
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: Spacing.one },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    minHeight: 56,
  },
  rowText: { flex: 1, gap: 1 },
  rowActions: { alignItems: 'center', gap: Spacing.two },
});
