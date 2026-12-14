import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { CounterCard } from '@/components/counter-card';
import { TimelineItem } from '@/components/timeline-item';
import { Button } from '@/components/ui/button';
import { Card, EmptyState, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { dayRange, formatAge, formatDayLabel, formatDuration, formatElapsed, formatTime } from '@/domain/datetime';
import { summarize } from '@/domain/entries';
import { predictNextFeeding, predictSleepWindow } from '@/domain/predictions';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';
import { useActiveChild, useAppStore } from '@/store/app-store';

export default function TodayScreen() {
  const router = useRouter();
  const theme = useTheme();
  const now = useNow(15_000);
  const child = useActiveChild();
  const entries = useAppStore((state) => state.entries);
  const stopTimer = useAppStore((state) => state.stopTimer);

  const todayEntries = useMemo(() => {
    const { since, until } = dayRange(now);
    return entries
      .filter((entry) => entry.startedAt >= since && entry.startedAt < until)
      .sort((a, b) => b.startedAt - a.startedAt);
  }, [entries, now]);

  const stats = useMemo(() => summarize(todayEntries), [todayEntries]);

  const feedingValue = stats.feedingStartedAt
    ? `кормится ${formatDuration(now - stats.feedingStartedAt)}`
    : stats.lastFeedingAt
      ? formatElapsed(stats.lastFeedingAt, now)
      : 'нет записей';

  const sleepValue = stats.sleepStartedAt
    ? `спит ${formatDuration(now - stats.sleepStartedAt)}`
    : stats.lastSleepEndAt
      ? `бодрствует ${formatDuration(now - stats.lastSleepEndAt)}`
      : 'нет записей';

  const diaperValue = stats.lastDiaperAt ? formatElapsed(stats.lastDiaperAt, now) : 'нет записей';

  if (!child) {
    return (
      <Screen>
        <EmptyState
          icon="🌱"
          title="Профиль не создан"
          body="Добавьте ребёнка, чтобы начать вести дневник."
          action={<Button label="Создать профиль" onPress={() => router.push(route('/onboarding'))} />}
        />
      </Screen>
    );
  }

  const currentSleep = todayEntries.find((entry) => entry.kind === 'sleep' && entry.endedAt === null);
  const currentFeeding = todayEntries.find(
    (entry) => entry.kind === 'feeding' && entry.endedAt === null,
  );

  const feedingForecast = predictNextFeeding(entries, now);
  const sleepForecast = predictSleepWindow(entries, now);

  return (
    <Screen
      title="Сегодня"
      subtitle={`${formatDayLabel(now)} · ${child.name}, ${formatAge(child.birthDate, new Date(now))}`}
    >
      <View style={styles.counters}>
        <CounterCard
          icon="🍼"
          label="Кормление"
          value={feedingValue}
          hint={`${stats.feedings} за сегодня`}
          color="feeding"
          active={Boolean(stats.feedingStartedAt)}
          onPress={() => router.push(route('/log-feeding'))}
        />
        <CounterCard
          icon="🌙"
          label="Сон"
          value={sleepValue}
          hint={`${stats.sleeps} за сегодня`}
          color="sleep"
          active={Boolean(stats.sleepStartedAt)}
          onPress={() => router.push(route('/log-sleep'))}
        />
        <CounterCard
          icon="🧷"
          label="Подгузник"
          value={diaperValue}
          hint={`${stats.diapers} за сегодня`}
          color="diaper"
          onPress={() => router.push(route('/log-diaper'))}
        />
      </View>

      {feedingForecast || sleepForecast ? (
        <Card style={styles.rhythm}>
          {feedingForecast ? (
            <View style={styles.rhythmRow}>
              <Text style={styles.rhythmIcon}>🍼</Text>
              <Text variant="small" color="textSecondary" style={styles.rhythmText}>
                Следующее кормление
              </Text>
              <Text variant="small" style={{ color: theme.feeding }}>
                {now > feedingForecast.to
                  ? 'пора'
                  : `≈ ${formatTime(feedingForecast.from)}–${formatTime(feedingForecast.to)}`}
              </Text>
            </View>
          ) : null}
          {sleepForecast ? (
            <View style={styles.rhythmRow}>
              <Text style={styles.rhythmIcon}>🌙</Text>
              <Text variant="small" color="textSecondary" style={styles.rhythmText}>
                Окно сна
              </Text>
              <Text variant="small" style={{ color: theme.sleep }}>
                {now > sleepForecast.to
                  ? 'пора укладывать'
                  : `≈ ${formatTime(sleepForecast.from)}–${formatTime(sleepForecast.to)}`}
              </Text>
            </View>
          ) : null}
          <Text variant="caption" color="textMuted">
            Прогноз по последним двум неделям — ориентир, а не расписание.
          </Text>
        </Card>
      ) : null}

      {currentSleep || currentFeeding ? (
        <Card style={{ borderColor: theme.sleep }}>
          {currentSleep ? (
            <RunningRow
              icon="🌙"
              title="Сон идёт"
              startedAt={currentSleep.startedAt}
              now={now}
              accentColor={theme.sleep}
              onStop={() => stopTimer(currentSleep.id, Date.now())}
            />
          ) : null}
          {currentFeeding ? (
            <RunningRow
              icon="🍼"
              title="Кормление идёт"
              startedAt={currentFeeding.startedAt}
              now={now}
              accentColor={theme.feeding}
              onStop={() => stopTimer(currentFeeding.id, Date.now())}
            />
          ) : null}
        </Card>
      ) : null}

      <SectionTitle
        action={
          todayEntries.length > 0 ? (
            <Button label="Вся лента" variant="ghost" size="sm" onPress={() => router.navigate(route('/timeline'))} />
          ) : undefined
        }
      >
        Последние записи
      </SectionTitle>

      {todayEntries.length === 0 ? (
        <EmptyState
          icon="🍼"
          title="Пока пусто"
          body="Первое кормление — самое простое начало. Дальше будет виден ритм дня."
          action={
            <Button
              label="Записать кормление"
              onPress={() => router.push(route('/log-feeding'))}
            />
          }
        />
      ) : (
        <Card style={styles.listCard}>
          {todayEntries.slice(0, 5).map((entry) => (
            <TimelineItem
              key={entry.id}
              entry={entry}
              onPress={() => router.push(route(`/entry/${entry.id}`))}
            />
          ))}
        </Card>
      )}

      <Text variant="caption" color="textMuted" center style={styles.footer}>
        Записи хранятся на устройстве. Приложение — помощник, а не замена педиатру.
      </Text>
    </Screen>
  );
}

function RunningRow({
  icon,
  title,
  startedAt,
  now,
  accentColor,
  onStop,
}: {
  icon: string;
  title: string;
  startedAt: number;
  now: number;
  accentColor: string;
  onStop: () => void;
}) {
  return (
    <View style={styles.runningRow}>
      <Text style={styles.runningIcon}>{icon}</Text>
      <View style={styles.runningText}>
        <Text variant="bodyBold">{title}</Text>
        <Text variant="small" style={{ color: accentColor }}>
          {formatTime(startedAt)} · {formatDuration(now - startedAt)}
        </Text>
      </View>
      <Button label="Закончить" size="sm" onPress={onStop} />
    </View>
  );
}

const styles = StyleSheet.create({
  counters: { flexDirection: 'row', gap: Spacing.two },
  rhythm: { gap: Spacing.one },
  rhythmRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 24 },
  rhythmIcon: { fontSize: 16 },
  rhythmText: { flex: 1 },
  listCard: { paddingVertical: Spacing.one },
  runningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.one,
  },
  runningIcon: { fontSize: 22 },
  runningText: { flex: 1, gap: 2 },
  footer: { marginTop: Spacing.two, paddingHorizontal: Spacing.four },
});
