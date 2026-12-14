import type { LogEntry } from '@/db/types';
import { dayBuckets, summarizePeriod, trendOf } from '@/domain/stats';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Полдень локального дня, отстоящего от `now` на `offset` суток назад. */
function noonDaysAgo(now: number, offset: number): number {
  const date = new Date(now);
  date.setHours(12, 0, 0, 0);
  return date.getTime() - offset * DAY;
}

function entry(overrides: Partial<LogEntry> & Pick<LogEntry, 'kind' | 'startedAt'>): LogEntry {
  return {
    id: `id-${Math.random()}`,
    childId: 'child',
    endedAt: null,
    payload: {},
    note: null,
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
    ...overrides,
  };
}

const NOW = new Date('2026-12-15T12:00:00').getTime();

describe('агрегация по дням', () => {
  it('складывает кормления, сон и подгузники в свои сутки', () => {
    const entries: LogEntry[] = [
      entry({ kind: 'feeding', startedAt: noonDaysAgo(NOW, 0), payload: { method: 'bottle', content: 'formula', volumeMl: 120 } }),
      entry({ kind: 'feeding', startedAt: noonDaysAgo(NOW, 0) + HOUR, payload: { method: 'breast', side: 'left', leftSec: 600, rightSec: 300 } }),
      entry({ kind: 'sleep', startedAt: noonDaysAgo(NOW, 0) - 2 * HOUR, endedAt: noonDaysAgo(NOW, 0), payload: {} }),
      entry({ kind: 'diaper', startedAt: noonDaysAgo(NOW, 0), payload: { diaper: 'wet' } }),
      entry({ kind: 'diaper', startedAt: noonDaysAgo(NOW, 1), payload: { diaper: 'dirty' } }),
    ];

    const buckets = dayBuckets(entries, 7, NOW);
    expect(buckets).toHaveLength(7);
    const today = buckets[buckets.length - 1];
    expect(today.feedings).toBe(2);
    expect(today.bottleMl).toBe(120);
    expect(today.breastMinutes).toBe(15);
    expect(today.diapers).toBe(1);
    expect(today.sleepMs).toBe(2 * HOUR);
    expect(buckets[buckets.length - 2].diapers).toBe(1);
  });

  it('дни без записей остаются нулевыми, а не исчезают', () => {
    const buckets = dayBuckets([], 7, NOW);
    expect(buckets).toHaveLength(7);
    expect(buckets.every((bucket) => bucket.feedings === 0)).toBe(true);
  });

  it('средние считаются по всем дням периода, включая пустые', () => {
    const entries: LogEntry[] = [
      entry({ kind: 'diaper', startedAt: noonDaysAgo(NOW, 0), payload: { diaper: 'wet' } }),
      entry({ kind: 'diaper', startedAt: noonDaysAgo(NOW, 1), payload: { diaper: 'wet' } }),
    ];
    const summary = summarizePeriod(dayBuckets(entries, 7, NOW));
    expect(summary.diapersPerDay).toBeCloseTo(2 / 7, 5);
  });

  it('тренд видит рост и падение сна', () => {
    const entries: LogEntry[] = [];
    for (let day = 0; day < 8; day += 1) {
      const hours = day < 4 ? 4 : 2;
      entries.push(
        entry({
          kind: 'sleep',
          startedAt: noonDaysAgo(NOW, day),
          endedAt: noonDaysAgo(NOW, day) + hours * HOUR,
          payload: {},
        }),
      );
    }
    const buckets = dayBuckets(entries, 8, NOW).sort((a, b) => a.key - b.key);
    expect(trendOf(buckets, (bucket) => bucket.sleepMs)).toBe('up');
  });
});
