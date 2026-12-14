/**
 * Прогнозы на основе истории: когда вероятно следующее кормление и окно сна.
 *
 * Это статистика по собственным записям, а не медицинская норма.
 * При малом количестве данных функция честно возвращает null.
 */
import type { LogEntry } from '@/db/types';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const HISTORY_DAYS = 14;

export type Confidence = 'low' | 'medium' | 'high';

export interface PredictedWindow {
  /** Ожидаемый момент. */
  expected: number;
  /** Начало окна. */
  from: number;
  /** Конец окна. */
  to: number;
  samples: number;
  confidence: Confidence;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function quantile(values: number[], q: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * q;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

function confidenceFor(samples: number): Confidence {
  if (samples >= 8) return 'high';
  if (samples >= 4) return 'medium';
  return 'low';
}

function startTimes(entries: LogEntry[], kind: 'feeding' | 'sleep', now: number): number[] {
  const since = now - HISTORY_DAYS * 24 * HOUR;
  return entries
    .filter((entry) => entry.kind === kind && entry.startedAt >= since)
    .map((entry) => entry.startedAt)
    .sort((a, b) => a - b);
}

function intervals(starts: number[], min: number, max: number): number[] {
  const result: number[] = [];
  for (let index = 1; index < starts.length; index += 1) {
    const gap = starts[index] - starts[index - 1];
    if (gap >= min && gap <= max) result.push(gap);
  }
  return result;
}

function buildWindow(base: number, samples: number[], minSpread: number, minBase: number): PredictedWindow | null {
  if (samples.length < 3) return null;
  const center = median(samples);
  const spread = Math.max(minSpread, (quantile(samples, 0.75) - quantile(samples, 0.25)) / 2);
  const expected = base + center;
  return {
    expected,
    from: Math.max(base + minBase, expected - spread),
    to: expected + spread,
    samples: samples.length,
    confidence: confidenceFor(samples.length),
  };
}

/** Следующее кормление: последнее начало + типичный интервал. */
export function predictNextFeeding(entries: LogEntry[], now: number): PredictedWindow | null {
  const starts = startTimes(entries, 'feeding', now);
  if (starts.length < 3) return null;
  const gaps = intervals(starts, 20 * MINUTE, 8 * HOUR);
  return buildWindow(starts[starts.length - 1], gaps, 10 * MINUTE, 20 * MINUTE);
}

/** Окно следующего сна: последнее пробуждение + типичное время бодрствования. */
export function predictSleepWindow(entries: LogEntry[], now: number): PredictedWindow | null {
  const since = now - HISTORY_DAYS * 24 * HOUR;
  const sleeps = entries
    .filter((entry) => entry.kind === 'sleep' && entry.endedAt !== null && entry.startedAt >= since)
    .sort((a, b) => a.startedAt - b.startedAt);

  if (sleeps.length < 4) return null;

  const awakeGaps: number[] = [];
  for (let index = 1; index < sleeps.length; index += 1) {
    const gap = sleeps[index].startedAt - (sleeps[index - 1].endedAt as number);
    if (gap >= 15 * MINUTE && gap <= 10 * HOUR) awakeGaps.push(gap);
  }

  const lastWake = sleeps[sleeps.length - 1].endedAt as number;
  return buildWindow(lastWake, awakeGaps, 15 * MINUTE, 10 * MINUTE);
}

export function confidenceLabel(confidence: Confidence): string {
  if (confidence === 'high') return 'похожие дни повторяются';
  if (confidence === 'medium') return 'есть несколько похожих дней';
  return 'мало данных, прогноз грубый';
}

/** Окно уже прошло: пора действовать, а не ждать. */
export function isWindowOverdue(window: PredictedWindow, now: number): boolean {
  return now > window.to;
}
