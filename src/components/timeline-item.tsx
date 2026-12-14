import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing, type ThemeColor } from '@/constants/theme';
import type { EntryKind, LogEntry } from '@/db/types';
import { entrySummary, entryKindLabel, isEntryRunning } from '@/domain/entries';
import { formatDuration, formatTime } from '@/domain/datetime';
import { useTheme } from '@/hooks/use-theme';

import { Text } from './ui/text';

const KIND_STYLE: Record<EntryKind, { icon: string; color: ThemeColor }> = {
  feeding: { icon: '🍼', color: 'feeding' },
  sleep: { icon: '🌙', color: 'sleep' },
  diaper: { icon: '🧷', color: 'diaper' },
  growth: { icon: '📈', color: 'growth' },
  temperature: { icon: '🌡️', color: 'danger' },
  med: { icon: '💊', color: 'danger' },
  symptom: { icon: '🩺', color: 'danger' },
  mood: { icon: '🙂', color: 'memory' },
};

export function entryAccent(kind: EntryKind): ThemeColor {
  return KIND_STYLE[kind].color;
}

export function entryIcon(kind: EntryKind): string {
  return KIND_STYLE[kind].icon;
}

/** Строка таймлайна: иконка, тип, описание, время. */
export function TimelineItem({
  entry,
  onPress,
  showKind = true,
}: {
  entry: LogEntry;
  onPress?: () => void;
  showKind?: boolean;
}) {
  const theme = useTheme();
  const accent = theme[KIND_STYLE[entry.kind].color];
  const running = isEntryRunning(entry);

  const timeLabel =
    entry.kind === 'sleep' && entry.endedAt
      ? `${formatTime(entry.startedAt)}–${formatTime(entry.endedAt)}`
      : formatTime(entry.startedAt);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.iconWrap, { backgroundColor: theme.backgroundElement }]}>
        <Text style={styles.icon}>{KIND_STYLE[entry.kind].icon}</Text>
      </View>

      <View style={styles.text}>
        <View style={styles.titleRow}>
          <Text variant="bodyBold" numberOfLines={1} style={styles.title}>
            {showKind ? entryKindLabel(entry.kind) : timeLabel}
          </Text>
          {running ? (
            <View style={[styles.badge, { backgroundColor: theme.backgroundSelected }]}>
              <Text variant="caption" color="textSecondary">
                идёт
              </Text>
            </View>
          ) : null}
        </View>
        <Text variant="small" color="textSecondary" numberOfLines={1}>
          {entrySummary(entry)}
          {entry.note ? ` · ${entry.note}` : ''}
        </Text>
      </View>

      <View style={styles.meta}>
        {showKind ? (
          <Text variant="caption" color="textMuted">
            {timeLabel}
          </Text>
        ) : null}
        {entry.kind === 'sleep' && entry.endedAt ? (
          <Text variant="caption" style={{ color: accent }}>
            {formatDuration(entry.endedAt - entry.startedAt)}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    minHeight: 56,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 18 },
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  title: { flexShrink: 1 },
  badge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: 1,
  },
  meta: { alignItems: 'flex-end', gap: 2 },
});
