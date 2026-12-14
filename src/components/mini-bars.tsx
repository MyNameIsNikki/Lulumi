import { StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Text } from './ui/text';

export interface BarDatum {
  label: string;
  value: number;
}

export interface MiniBarsProps {
  data: BarDatum[];
  color: string;
  height?: number;
  /** Подпись под графиком слева (начало периода). */
  startLabel?: string;
  /** Подпись под графиком справа (конец периода). */
  endLabel?: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
}

/** Простой столбчатый график без SVG: высота столбца пропорциональна значению. */
export function MiniBars({
  data,
  color,
  height = 120,
  startLabel,
  endLabel,
  formatValue,
  emptyLabel = 'Пока нет данных',
}: MiniBarsProps) {
  const theme = useTheme();
  const max = data.reduce((value, item) => Math.max(value, item.value), 0);

  if (data.length === 0 || max <= 0) {
    return (
      <Text variant="small" color="textMuted">
        {emptyLabel}
      </Text>
    );
  }

  return (
    <View style={styles.root}>
      <View style={[styles.bars, { height }]}>
        {data.map((item, index) => {
          const ratio = item.value / max;
          const barHeight = Math.max(item.value > 0 ? 3 : 1, Math.round(ratio * height));
          return (
            <View key={`${item.label}-${index}`} style={styles.barSlot}>
              <View
                style={[
                  styles.bar,
                  {
                    height: barHeight,
                    backgroundColor: item.value > 0 ? color : theme.backgroundSelected,
                    opacity: item.value > 0 ? 0.55 + 0.45 * ratio : 1,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
      {formatValue ? (
        <Text variant="caption" color="textMuted" center>
          {formatValue(max)}
        </Text>
      ) : null}
      {startLabel || endLabel ? (
        <View style={styles.labels}>
          <Text variant="caption" color="textMuted">
            {startLabel}
          </Text>
          <Text variant="caption" color="textMuted">
            {endLabel}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: Spacing.one },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  barSlot: { flex: 1, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: Radius.sm / 2, minHeight: 1 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
});
