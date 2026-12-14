import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, ListRow, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { formatAge, formatMinutesOfDay } from '@/domain/datetime';
import { nextOccurrence } from '@/domain/reminders';
import { useNow } from '@/hooks/use-now';
import { route } from '@/lib/navigation';
import { useActiveChild, useAppStore } from '@/store/app-store';

export default function MoreScreen() {
  const router = useRouter();
  const child = useActiveChild();
  const now = useNow(60_000);
  const reminders = useAppStore((state) => state.reminders);
  const routine = useAppStore((state) => state.routine);
  const checklists = useAppStore((state) => state.checklists);
  const health = useAppStore((state) => state.health);

  const enabledReminders = reminders.filter((item) => item.enabled);
  const nextReminder = enabledReminders
    .map((item) => ({ item, at: nextOccurrence(item, new Date(now)) }))
    .filter((entry): entry is { item: (typeof enabledReminders)[number]; at: Date } => entry.at !== null)
    .sort((a, b) => a.at.getTime() - b.at.getTime())[0];

  const checkedTotal = checklists.reduce((sum, list) => sum + list.checked.length, 0);
  const itemsTotal = checklists.reduce((sum, list) => sum + list.items.length, 0);

  const healthFilled = Boolean(
    health &&
      (health.allergies.length > 0 ||
        health.diagnoses.length > 0 ||
        health.bloodType ||
        health.doctorPhone),
  );

  return (
    <Screen
      title="Ещё"
      subtitle={child ? `${child.name} · ${formatAge(child.birthDate)}` : undefined}
    >
      <SectionTitle>Здоровье</SectionTitle>
      <Card style={styles.card}>
        <ListRow
          leading={<Text style={styles.icon}>🩺</Text>}
          title="Здоровье"
          subtitle={
            healthFilled
              ? health?.allergies.length
                ? `Аллергии: ${health.allergies.join(', ')}`
                : 'Медкарта заполнена'
              : 'Медкарта, прививки, экстренная карточка'
          }
          trailing={<Text variant="small" color="textMuted">›</Text>}
          onPress={() => router.push(route('/health'))}
        />
      </Card>

      <SectionTitle>Развитие</SectionTitle>
      <Card style={styles.card}>
        <ListRow
          leading={<Text style={styles.icon}>🌱</Text>}
          title="Статьи и игры"
          subtitle="Короткие материалы и занятия по возрасту"
          trailing={<Text variant="small" color="textMuted">›</Text>}
          onPress={() => router.push(route('/learn'))}
        />
        <ListRow
          leading={<Text style={styles.icon}>📊</Text>}
          title="Аналитика и прогнозы"
          subtitle="Средние за неделю, сон и кормления по дням, окна кормления и сна"
          trailing={<Text variant="small" color="textMuted">›</Text>}
          onPress={() => router.push(route('/insights'))}
        />
      </Card>

      <SectionTitle>Организация</SectionTitle>
      <Card style={styles.card}>
        <ListRow
          leading={<Text style={styles.icon}>🕘</Text>}
          title="Режим дня"
          subtitle={
            nextReminder
              ? `Далее: ${nextReminder.item.title} · ${formatMinutesOfDay(nextReminder.at.getHours() * 60 + nextReminder.at.getMinutes())}`
              : routine.length > 0
                ? `${routine.length} блоков в режиме`
                : 'Соберите расписание сна и кормлений'
          }
          trailing={<Text variant="small" color="textMuted">›</Text>}
          onPress={() => router.push(route('/routine'))}
        />
        <ListRow
          leading={<Text style={styles.icon}>✅</Text>}
          title="Чек-листы"
          subtitle={
            checklists.length > 0
              ? `${checklists.length} списков · отмечено ${checkedTotal} из ${itemsTotal}`
              : 'Аптечка, поездка, садик — ничего не забыть'
          }
          trailing={<Text variant="small" color="textMuted">›</Text>}
          onPress={() => router.push(route('/checklists'))}
        />
        <ListRow
          leading={<Text style={styles.icon}>⏰</Text>}
          title="Напоминания"
          subtitle={
            enabledReminders.length > 0
              ? `${enabledReminders.length} активных`
              : 'Кормление, лекарство, прогулка'
          }
          trailing={<Text variant="small" color="textMuted">›</Text>}
          onPress={() => router.push(route('/reminders'))}
        />
      </Card>

      <SectionTitle>Приложение</SectionTitle>
      <Card style={styles.card}>
        <ListRow
          leading={<Text style={styles.icon}>⚙️</Text>}
          title="Профиль и настройки"
          subtitle="Имя, пол, дата рождения, экспорт данных"
          trailing={<Text variant="small" color="textMuted">›</Text>}
          onPress={() => router.push(route('/settings'))}
        />
      </Card>

      <View style={styles.about}>
        <Text variant="caption" color="textMuted" center>
          Lulumi 1.0 — спокойный дневник малыша. Данные не покидают телефон.
        </Text>
        <Text variant="caption" color="textMuted" center>
          Приложение помогает вести записи, а не ставить диагноз.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: Spacing.one },
  icon: { fontSize: 20 },
  about: { gap: Spacing.one, marginTop: Spacing.two, paddingHorizontal: Spacing.four },
});
