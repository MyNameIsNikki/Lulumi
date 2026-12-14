import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { MiniBars } from '@/components/mini-bars';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/fields';
import { Card, EmptyState, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { formatDuration, formatTime } from '@/domain/datetime';
import {
  confidenceLabel,
  isWindowOverdue,
  predictNextFeeding,
  predictSleepWindow,
  type PredictedWindow,
} from '@/domain/predictions';
import { dayBuckets, summarizePeriod, trendLabel } from '@/domain/stats';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

const PERIODS = [7, 14, 30];

export default function InsightsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const now = useNow(60_000);
  const entries = useAppStore((state) => state.entries);
  const [period, setPeriod] = useState(7);

  const buckets = useMemo(() => dayBuckets(entries, period, now), [entries, period, now]);
  const summary = useMemo(() => summarizePeriod(buckets), [buckets]);
  const feeding = useMemo(() => predictNextFeeding(entries, now), [entries, now]);
  const sleep = useMemo(() => predictSleepWindow(entries, now), [entries, now]);

  const sleepBars = buckets.map((bucket) => ({
    label: bucket.dateISO,
    value: Math.round((bucket.sleepMs / 3_600_000) * 10) / 10,
  }));
  const feedingBars = buckets.map((bucket) => ({
    label: bucket.dateISO,
    value: bucket.feedings,
  }));

  const isEmpty = summary.totalSleepMs === 0 && summary.feedingsPerDay === 0;

  return (
    <Screen
      title="Аналитика"
      subtitle="Средние по вашим записям и прогнозы ритма"
      headerRight={
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />
      }
    >
      <View style={styles.chips}>
        {PERIODS.map((days) => (
          <Chip
            key={days}
            label={`${days} дней`}
            selected={period === days}
            onPress={() => setPeriod(days)}
          />
        ))}
      </View>

      {isEmpty ? (
        <EmptyState
          icon="📊"
          title="Данных пока мало"
          body="Записывайте кормления и сон хотя бы несколько дней — здесь появятся средние и прогноз."
        />
      ) : (
        <>
          <View style={styles.grid}>
            <SummaryTile
              label="Сон в сутки"
              value={formatDuration(summary.sleepMsPerDay)}
              hint={trendLabel(summary.sleepTrend, 'sleep')}
            />
            <SummaryTile
              label="Кормлений в сутки"
              value={round(summary.feedingsPerDay)}
              hint={trendLabel(summary.feedingTrend, 'feeding')}
            />
            <SummaryTile label="Подгузников в сутки" value={round(summary.diapersPerDay)} />
            <SummaryTile label="Самый длинный сон" value={formatDuration(summary.longestSleepMs)} />
          </View>

          {summary.bottleMlPerDay > 0 ? (
            <Text variant="small" color="textSecondary">
              Смесь или сцеженное: {round(summary.bottleMlPerDay)} мл в сутки
            </Text>
          ) : null}
          {summary.breastMinutesPerDay > 0 ? (
            <Text variant="small" color="textSecondary">
              У груди: {Math.round(summary.breastMinutesPerDay)} минут в сутки
            </Text>
          ) : null}

          <SectionTitle>Сон по дням</SectionTitle>
          <Card>
            <MiniBars
              data={sleepBars}
              color={theme.sleep}
              height={110}
              formatValue={(value) => `максимум ${value} ч`}
              startLabel={`${period} дней назад`}
              endLabel="сегодня"
            />
          </Card>

          <SectionTitle>Кормления по дням</SectionTitle>
          <Card>
            <MiniBars
              data={feedingBars}
              color={theme.feeding}
              height={90}
              formatValue={(value) => `максимум ${value}`}
              startLabel={`${period} дней назад`}
              endLabel="сегодня"
            />
          </Card>
        </>
      )}

      <SectionTitle>Прогноз</SectionTitle>
      <Card style={styles.predictions}>
        <PredictionRow
          title="Следующее кормление"
          window={feeding}
          now={now}
          accent={theme.feeding}
          empty="Нужно хотя бы 3 кормления, чтобы увидеть интервал"
        />
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <PredictionRow
          title="Окно следующего сна"
          window={sleep}
          now={now}
          accent={theme.sleep}
          empty="Нужно хотя бы 4 завершённых сна, чтобы увидеть ритм"
        />
        <Text variant="caption" color="textMuted">
          Прогноз строится по последним двум неделям ваших записей. Это ориентир для планирования,
          а не медицинская норма.
        </Text>
      </Card>
    </Screen>
  );
}

function round(value: number): string {
  return value >= 10 ? String(Math.round(value)) : String(Math.round(value * 10) / 10);
}

function SummaryTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: theme.backgroundElement }]}>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
      <Text variant="heading">{value}</Text>
      {hint ? (
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

function PredictionRow({
  title,
  window,
  now,
  accent,
  empty,
}: {
  title: string;
  window: PredictedWindow | null;
  now: number;
  accent: string;
  empty: string;
}) {
  return (
    <View style={styles.predictionRow}>
      <View style={styles.predictionText}>
        <Text variant="bodyBold">{title}</Text>
        {window ? (
          <Text variant="small" style={{ color: accent }}>
            {isWindowOverdue(window, now) ? 'вероятно, уже пора' : `≈ ${formatTime(window.from)}–${formatTime(window.to)}`}
          </Text>
        ) : (
          <Text variant="small" color="textMuted">
            {empty}
          </Text>
        )}
      </View>
      {window ? (
        <Text variant="caption" color="textMuted" style={styles.confidence}>
          {confidenceLabel(window.confidence)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  tile: {
    width: '48%',
    borderRadius: Radius.md,
    padding: Spacing.three,
    gap: 2,
  },
  predictions: { gap: Spacing.two },
  predictionRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  predictionText: { flex: 1, gap: 2 },
  confidence: { maxWidth: 140, textAlign: 'right' },
  divider: { height: StyleSheet.hairlineWidth },
});
