/**
 * Рост и вес: точки из журнала, линии ВОЗ (−2σ, медиана, +2σ), z-оценки.
 *
 * Стандарты ВОЗ — ориентир для здоровых детей, а не диагноз. Тексты в приложении
 * намеренно мягкие: «ниже типичного диапазона», а не «отставание».
 */
import {
  correctedAgeInDays,
  heightForAge,
  headCircumferenceForAge,
  type Indicator,
  valueAtZScore,
  weightForAge,
} from 'who-growth-standards';

import type { Child, EntryPayload, LogEntry, Sex } from '@/db/types';

import { ageInDays as localAgeInDays, parseDateOnly } from './datetime';

export type GrowthMetric = 'weight' | 'height' | 'head';

export const GROWTH_INDICATOR: Record<GrowthMetric, Indicator> = {
  weight: 'wfa',
  height: 'lhfa',
  head: 'hcfa',
};

export const GROWTH_METRIC_LABELS: Record<GrowthMetric, string> = {
  weight: 'Вес',
  height: 'Рост',
  head: 'Окружность головы',
};

export const GROWTH_METRIC_UNITS: Record<GrowthMetric, string> = {
  weight: 'кг',
  height: 'см',
  head: 'см',
};

/** Верхняя граница графиков в днях: 2 года. Дальше кривые читаются хуже. */
export const CHART_MAX_AGE_DAYS = 730;

export interface GrowthPoint {
  ageDays: number;
  value: number;
  at: number;
}

/**
 * Возраст для оценки роста: для недоношенных (<37 недель) — скорректированный.
 * Если малыш родился на 34-й неделе, в 3 месяца он «как 2 месяца» по стандартам.
 */
export function growthAgeDays(child: Pick<Child, 'birthDate' | 'gestationalWeeks'>, at: Date = new Date()): number {
  const chronological = localAgeInDays(child.birthDate, at);
  if (child.gestationalWeeks === null || child.gestationalWeeks >= 37) {
    return chronological;
  }
  return Math.max(0, correctedAgeInDays(chronological, child.gestationalWeeks));
}

function payloadNumbers(payload: EntryPayload): { weight?: number; height?: number; head?: number } {
  const raw = payload as Record<string, unknown>;
  const pick = (key: string) => (typeof raw[key] === 'number' ? (raw[key] as number) : undefined);
  return { weight: pick('weightKg'), height: pick('heightCm'), head: pick('headCm') };
}

/** Разбирает записи kind='growth' в точки по каждой метрике. */
export function growthPoints(
  child: Child,
  entries: LogEntry[],
): Record<GrowthMetric, GrowthPoint[]> {
  const result: Record<GrowthMetric, GrowthPoint[]> = { weight: [], height: [], head: [] };

  for (const entry of entries) {
    if (entry.kind !== 'growth') continue;

    const { weight, height, head } = payloadNumbers(entry.payload);
    const ageDays = growthAgeDays(child, new Date(entry.startedAt));

    if (typeof weight === 'number') result.weight.push({ ageDays, value: weight, at: entry.startedAt });
    if (typeof height === 'number') result.height.push({ ageDays, value: height, at: entry.startedAt });
    if (typeof head === 'number') result.head.push({ ageDays, value: head, at: entry.startedAt });
  }

  for (const key of Object.keys(result) as GrowthMetric[]) {
    result[key].sort((a, b) => a.at - b.at);
  }

  return result;
}

export interface ReferenceLine {
  zScore: number;
  points: { ageDays: number; value: number }[];
}

export interface GrowthChartData {
  maxAgeDays: number;
  lines: ReferenceLine[];
}

/**
 * Опорные линии ВОЗ от 0 до `maxAgeDays` с шагом в неделю.
 * `clamp` включён: на границах таблицы линия не должна падать с ошибкой.
 */
export function growthReference(
  metric: GrowthMetric,
  sex: Sex,
  maxAgeDays: number = CHART_MAX_AGE_DAYS,
): GrowthChartData {
  const indicator = GROWTH_INDICATOR[metric];
  const upper = Math.min(CHART_MAX_AGE_DAYS, Math.max(56, maxAgeDays));
  const step = 7;
  const zScores = [-2, 0, 2];

  const lines: ReferenceLine[] = zScores.map((zScore) => ({ zScore, points: [] }));

  for (let ageDays = 0; ageDays <= upper; ageDays += step) {
    for (const line of lines) {
      try {
        const value = valueAtZScore(indicator, sex, line.zScore, ageDays, { clamp: true });
        line.points.push({ ageDays, value: Math.round(value * 100) / 100 });
      } catch {
        // Точка вне таблицы ВОЗ — просто не рисуем её.
      }
    }
  }

  return { maxAgeDays: upper, lines };
}

export interface GrowthAssessment {
  zScore: number;
  percentile: number;
  /** Мягкая формулировка, без медицинских терминов вроде «отставание». */
  label: string;
}

/**
 * Оценка последнего измерения относительно норм ВОЗ.
 * Возвращает null, если метрика отсутствует или возраст вне таблицы.
 */
export function assessGrowth(
  metric: GrowthMetric,
  sex: Sex,
  value: number,
  ageDays: number,
): GrowthAssessment | null {
  try {
    const result =
      metric === 'weight'
        ? weightForAge(value, { sex, ageDays })
        : metric === 'height'
          ? heightForAge(value, { sex, ageDays })
          : headCircumferenceForAge(value, { sex, ageDays });

    const z = result.zScore;
    let label: string;
    if (z < -3) label = 'существенно ниже типичного диапазона';
    else if (z < -2) label = 'ниже типичного диапазона';
    else if (z <= 2) label = 'в типичном диапазоне';
    else if (z <= 3) label = 'выше типичного диапазона';
    else label = 'существенно выше типичного диапазона';

    return {
      zScore: Math.round(z * 10) / 10,
      percentile: Math.round(result.percentile),
      label,
    };
  } catch {
    return null;
  }
}

/** Последнее измерение по метрике (или null). */
export function latestPoint(points: GrowthPoint[]): GrowthPoint | null {
  return points.length > 0 ? points[points.length - 1] : null;
}

/** Возраст ребёнка в днях без поправки — для отображения. */
export function chronologicalAgeDays(child: Pick<Child, 'birthDate'>, at: Date = new Date()): number {
  return localAgeInDays(child.birthDate, at);
}

/** Удобный хелпер для тестов и форм: возраст на конкретную дату-строку. */
export function ageAtDate(birthDate: string, date: string): number {
  return localAgeInDays(birthDate, parseDateOnly(date));
}
