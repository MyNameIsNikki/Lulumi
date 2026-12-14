import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { TimelineItem } from '@/components/timeline-item';
import { EmptyState, Screen } from '@/components/ui/layout';
import { Chip } from '@/components/ui/fields';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { dayKey, formatDayLabel } from '@/domain/datetime';
import { entryKindLabel } from '@/domain/entries';
import type { EntryKind } from '@/db/types';
import { route } from '@/lib/navigation';
import { useActiveChild, useAppStore } from '@/store/app-store';

type FilterKey = EntryKind | 'all' | 'health';

const HEALTH_KINDS: EntryKind[] = ['temperature', 'med', 'symptom', 'mood'];

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Всё' },
  { key: 'feeding', label: entryKindLabel('feeding') },
  { key: 'sleep', label: entryKindLabel('sleep') },
  { key: 'diaper', label: entryKindLabel('diaper') },
  { key: 'growth', label: entryKindLabel('growth') },
  { key: 'health', label: 'Здоровье' },
];

function matches(entryKind: EntryKind, filter: FilterKey): boolean {
  if (filter === 'all') return true;
  if (filter === 'health') return HEALTH_KINDS.includes(entryKind);
  return entryKind === filter;
}

export default function TimelineScreen() {
  const router = useRouter();
  const child = useActiveChild();
  const entries = useAppStore((state) => state.entries);
  const [filter, setFilter] = useState<FilterKey>('all');

  const days = useMemo(() => {
    const filtered = entries.filter((entry) => matches(entry.kind, filter));
    const sorted = [...filtered].sort((a, b) => b.startedAt - a.startedAt);

    const groups: { key: number; at: number; entries: typeof sorted }[] = [];
    for (const entry of sorted) {
      const key = dayKey(entry.startedAt);
      const last = groups[groups.length - 1];
      if (last && last.key === key) {
        last.entries.push(entry);
      } else {
        groups.push({ key, at: entry.startedAt, entries: [entry] });
      }
    }
    return groups;
  }, [entries, filter]);

  return (
    <Screen title="Лента" subtitle={child ? `Записи о ${child.name}` : undefined}>
      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <Chip
            key={item.key}
            label={item.label}
            selected={filter === item.key}
            onPress={() => setFilter(item.key)}
          />
        ))}
      </View>

      {days.length === 0 ? (
        <EmptyState
          icon="🗓️"
          title="Записей пока нет"
          body="Сон, кормление и подгузник — начните с кнопки «+» внизу. Остальное добавится по ходу дня."
        />
      ) : (
        days.map((day) => (
          <View key={day.key} style={styles.day}>
            <Text variant="small" color="textSecondary" style={styles.dayLabel}>
              {formatDayLabel(day.at)}
            </Text>
            <View>
              {day.entries.map((entry) => (
                <TimelineItem
                  key={entry.id}
                  entry={entry}
                  onPress={() => router.push(route(`/entry/${entry.id}`))}
                />
              ))}
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  day: { gap: Spacing.one },
  dayLabel: { paddingTop: Spacing.two, paddingHorizontal: Spacing.one },
});
