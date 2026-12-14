import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Polyline, Text as SvgText } from 'react-native-svg';

import { Spacing } from '@/constants/theme';
import type { Sex } from '@/db/types';
import { growthReference, type GrowthMetric, type GrowthPoint } from '@/domain/growth';
import { useTheme } from '@/hooks/use-theme';

interface GrowthChartProps {
  metric: GrowthMetric;
  sex: Sex;
  points: GrowthPoint[];
  height?: number;
}

const PAD = { top: 10, right: 12, bottom: 26, left: 38 };

/**
 * График роста с коридором ВОЗ: пунктиром −2σ и +2σ, сплошной медианой.
 * Свои измерения — точки и ломаная. Без библиотек графиков: SVG проще и легче.
 */
export function GrowthChart({ metric, sex, points, height = 220 }: GrowthChartProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);

  const lastPoint = points.length > 0 ? points[points.length - 1] : null;
  const maxAge = Math.max(90, lastPoint ? lastPoint.ageDays + 30 : 180);
  const reference = growthReference(metric, sex, maxAge);

  const allValues = [
    ...reference.lines.flatMap((line) => line.points.map((point) => point.value)),
    ...points.map((point) => point.value),
  ];

  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const valuePad = (maxValue - minValue) * 0.08 || 1;
  const yMin = minValue - valuePad;
  const yMax = maxValue + valuePad;

  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const plotHeight = height - PAD.top - PAD.bottom;

  const x = (ageDays: number) => PAD.left + (ageDays / maxAge) * plotWidth;
  const y = (value: number) => PAD.top + plotHeight - ((value - yMin) / (yMax - yMin)) * plotHeight;

  const lineColor = (zScore: number) =>
    zScore === 0 ? theme.textMuted : theme.border;

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.container}>
      {width > 0 ? (
        <Svg width={width} height={height}>
          {reference.lines.map((line) => (
            <Polyline
              key={line.zScore}
              points={line.points.map((point) => `${x(point.ageDays)},${y(point.value)}`).join(' ')}
              fill="none"
              stroke={lineColor(line.zScore)}
              strokeWidth={line.zScore === 0 ? 1.5 : 1}
              strokeDasharray={line.zScore === 0 ? undefined : '4 4'}
            />
          ))}

          {/* Подписи месяцев по оси X. */}
          {[0, 6, 12, 18, 24]
            .filter((month) => month * 30.4 <= maxAge)
            .map((month) => (
              <SvgText
                key={month}
                x={x(month * 30.4)}
                y={height - 8}
                fontSize={11}
                fill={theme.textMuted}
                textAnchor="middle"
              >
                {month} мес
              </SvgText>
            ))}

          {/* Значения коридора: только минимум и максимум, чтобы не шуметь. */}
          <SvgText x={PAD.left - 6} y={y(yMax) + 4} fontSize={11} fill={theme.textMuted} textAnchor="end">
            {yMax.toFixed(1)}
          </SvgText>
          <SvgText x={PAD.left - 6} y={y(yMin)} fontSize={11} fill={theme.textMuted} textAnchor="end">
            {yMin.toFixed(1)}
          </SvgText>

          {points.length > 1 ? (
            <Polyline
              points={points.map((point) => `${x(point.ageDays)},${y(point.value)}`).join(' ')}
              fill="none"
              stroke={theme.growth}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
          ) : null}

          {points.map((point) => (
            <Circle
              key={`${point.at}`}
              cx={x(point.ageDays)}
              cy={y(point.value)}
              r={point === lastPoint ? 5 : 3.5}
              fill={point === lastPoint ? theme.growth : theme.surface}
              stroke={theme.growth}
              strokeWidth={2}
            />
          ))}
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    minHeight: 220,
    marginTop: Spacing.two,
  },
});
