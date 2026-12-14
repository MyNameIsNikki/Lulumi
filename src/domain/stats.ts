/**
 * Агрегация потока записей по дням: средние за период, тренд, крайние значения.
 * Чистый слой без React и БД.
 */
import { startOfDay } from 'date-fns';

import type { LogEntry } from '@/db/types';

import { dayKey, toDateOnly } from './datetime';

export interface DayBucket {
  /** Начало локальных суток, epoch ms. */
  key: number;
  /** YYYY-MM-DD. */
  dateISO: string;
  feedings: number;
  breastMinutes: number;
  bottleMl: number;
  sleeps: number;
  sleepMs: number;
  diapers: number;
}

const HOUR = 60 * 60 * 1000;

function payloadNumber(entry: LogEntry, field: string): number {
  const payload = entry.payload as Partial<Record<string, unknown>> | undefined;
  const value = payload?.[field];
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function breastMinutesOf(entry: LogEntry): number {
  return (payloadNumber(entry, 'leftSec') + payloadNumber(entry, 'rightSec')) / 60;
}

/** Пустая корзина суток — чтобы графики не «прыгали» на днях без записей. */
export function emptyBucket(at: number): DayBucket {
  return {
    key: startOfDay(at).getTime(),
    dateISO: toDateOnly(new Date(at)),
    feedings: 0,
    breastMinutes: 0,
    bottleMl: 0,
    sleeps: 0,
    sleepMs: 0,
    diapers: 0,
  };
}

/** Корзины за последние `days` суток, от старых к новым. Сон относится к дню начала. */
export function dayBuckets(entries: LogEntry[], days: number, now: number): DayBucket[] {
  const buckets = new Map<number, DayBucket>();
  const today = startOfDay(now);

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const at = today.getTime() - offset * 24 * HOUR;
    const bucket = emptyBucket(at);
    buckets.set(bucket.key, bucket);
  }

  for (const entry of entries) {
    const key = dayKey(entry.startedAt);
    const bucket = buckets.get(key);
    if (!bucket) continue;

    if (entry.kind === 'feeding') {
      bucket.feedings += 1;
      const method = (entry.payload as { method?: string } | undefined)?.method;
      if (method === 'breast') {
        bucket.breastMinutes += breastMinutesOf(entry);
      } else if (method === 'bottle') {
        bucket.bottleMl += payloadNumber(entry, 'volumeMl');
      }
    } else if (entry.kind === 'sleep') {
      bucket.sleeps += 1;
      if (entry.endedAt !== null) {
        bucket.sleepMs += Math.max(0, entry.endedAt - entry.startedAt);
      }
    } else if (entry.kind === 'diaper') {
      bucket.diapers += 1;
    }
  }

  return [...buckets.values()].sort((a, b) => a.key - b.key);
}

export function meanOf(buckets: DayBucket[], pick: (bucket: DayBucket) => number): number {
  if (buckets.length === 0) return 0;
  return buckets.reduce((sum, bucket) => sum + pick(bucket), 0) / buckets.length;
}

export type TrendDirection = 'up' | 'down' | 'steady';

/** Сравнение двух половин периода: изменение важнее абсолютного значения. */
export function trendOf(
  buckets: DayBucket[],
  pick: (bucket: DayBucket) => number,
  threshold = 0.15,
): TrendDirection {
  if (buckets.length < 4) return 'steady';
  const half = Math.floor(buckets.length / 2);
  const older = buckets.slice(0, half);
  const recent = buckets.slice(buckets.length - half);
  const before = meanOf(older, pick);
  const after = meanOf(recent, pick);
  if (before <= 0) return after > 0 ? 'up' : 'steady';
  const change = (after - before) / before;
  if (change > threshold) return 'up';
  if (change < -threshold) return 'down';
  return 'steady';
}

export interface PeriodSummary {
  days: number;
  feedingsPerDay: number;
  breastMinutesPerDay: number;
  bottleMlPerDay: number;
  sleepMsPerDay: number;
  sleepsPerDay: number;
  diapersPerDay: number;
  longestSleepMs: number;
  sleepTrend: TrendDirection;
  feedingTrend: TrendDirection;
  totalSleepMs: number;
}

export function summarizePeriod(buckets: DayBucket[]): PeriodSummary {
  const longest = buckets.reduce((max, bucket) => Math.max(max, bucket.sleepMs), 0);
  return {
    days: buckets.length,
    feedingsPerDay: meanOf(buckets, (bucket) => bucket.feedings),
    breastMinutesPerDay: meanOf(buckets, (bucket) => bucket.breastMinutes),
    bottleMlPerDay: meanOf(buckets, (bucket) => bucket.bottleMl),
    sleepMsPerDay: meanOf(buckets, (bucket) => bucket.sleepMs),
    sleepsPerDay: meanOf(buckets, (bucket) => bucket.sleeps),
    diapersPerDay: meanOf(buckets, (bucket) => bucket.diapers),
    longestSleepMs: longest,
    sleepTrend: trendOf(buckets, (bucket) => bucket.sleepMs),
    feedingTrend: trendOf(buckets, (bucket) => bucket.feedings),
    totalSleepMs: buckets.reduce((sum, bucket) => sum + bucket.sleepMs, 0),
  };
}

export function trendLabel(trend: TrendDirection, metric: 'sleep' | 'feeding'): string {
  if (trend === 'steady') return 'стабильно';
  const up = trend === 'up';
  if (metric === 'sleep') return up ? 'сна стало больше' : 'сна стало меньше';
  return up ? 'кормлений стало больше' : 'кормлений стало меньше';
}
