import type { LogEntry } from '@/db/types';

import { dayStatsLine, entryDuration, entrySummary, summarize } from '../entries';

const HOUR = 60 * 60 * 1000;

function entry(partial: Partial<LogEntry> & Pick<LogEntry, 'kind'>): LogEntry {
  return {
    id: 'e1',
    childId: 'c1',
    startedAt: 0,
    endedAt: 0,
    payload: {},
    note: null,
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
    ...partial,
  };
}

describe('entrySummary', () => {
  it('описывает кормления', () => {
    expect(
      entrySummary(
        entry({
          kind: 'feeding',
          payload: { method: 'breast', side: 'left', leftSec: 600 },
        }),
      ),
    ).toBe('левая грудь · 10 минут');

    expect(
      entrySummary(
        entry({ kind: 'feeding', payload: { method: 'bottle', content: 'formula', volumeMl: 120 } }),
      ),
    ).toBe('смесь · 120 мл');

    expect(
      entrySummary(entry({ kind: 'feeding', payload: { method: 'solid', foods: ['кабачок'] } })),
    ).toBe('кабачок');
  });

  it('описывает сон', () => {
    expect(
      entrySummary(
        entry({
          kind: 'sleep',
          startedAt: 1_000,
          endedAt: 1_000 + 80 * 60_000,
          payload: { quality: 'good', nightWakings: 0 },
        }),
      ),
    ).toBe('1 ч 20 мин · хороший сон');

    expect(entrySummary(entry({ kind: 'sleep', endedAt: null, payload: {} }))).toBe('идёт сейчас');
  });

  it('описывает подгузник и рост', () => {
    expect(entrySummary(entry({ kind: 'diaper', payload: { diaper: 'mixed' } }))).toBe(
      'мокрый и грязный',
    );
    expect(entrySummary(entry({ kind: 'growth', payload: { weightKg: 7.4, heightCm: 68 } }))).toBe(
      '7.4 кг · 68 см',
    );
  });
});

describe('summarize', () => {
  const entries: LogEntry[] = [
    entry({ id: 'a', kind: 'feeding', startedAt: 1 * HOUR, payload: { method: 'bottle', content: 'formula', volumeMl: 120 } }),
    entry({ id: 'b', kind: 'feeding', startedAt: 5 * HOUR, payload: { method: 'breast', side: 'both', leftSec: 600, rightSec: 300 } }),
    entry({ id: 'c', kind: 'sleep', startedAt: 2 * HOUR, endedAt: 3 * HOUR, payload: {} }),
    entry({ id: 'd', kind: 'diaper', startedAt: 4 * HOUR, payload: { diaper: 'wet' } }),
    entry({ id: 'e', kind: 'diaper', startedAt: 6 * HOUR, payload: { diaper: 'mixed' } }),
    entry({ id: 'f', kind: 'temperature', startedAt: 7 * HOUR, payload: { celsius: 36.8 } }),
  ];

  it('считает кормления, сон и подгузники', () => {
    const stats = summarize(entries);
    expect(stats.feedings).toBe(2);
    expect(stats.bottleMl).toBe(120);
    expect(stats.breastMinutes).toBe(15);
    expect(stats.sleepMs).toBe(HOUR);
    expect(stats.sleeps).toBe(1);
    expect(stats.diapers).toBe(2);
    expect(stats.wetDiapers).toBe(2);
    expect(stats.dirtyDiapers).toBe(1);
    expect(stats.lastFeedingAt).toBe(5 * HOUR);
    expect(stats.lastDiaperAt).toBe(6 * HOUR);
  });

  it('находит активные таймеры', () => {
    const stats = summarize([
      ...entries,
      entry({ id: 'g', kind: 'sleep', startedAt: 9 * HOUR, endedAt: null, payload: {} }),
      entry({ id: 'h', kind: 'feeding', startedAt: 10 * HOUR, endedAt: null, payload: { method: 'breast', side: 'left' } }),
    ]);
    expect(stats.sleepStartedAt).toBe(9 * HOUR);
    expect(stats.feedingStartedAt).toBe(10 * HOUR);
  });

  it('пишет строку для дашборда', () => {
    expect(dayStatsLine(summarize(entries))).toBe('2 кормления · 1 час · 2 подгузника');
    expect(dayStatsLine(summarize([]))).toBe('Пока нет записей');
  });
});

describe('entryDuration', () => {
  it('возвращает null для незакрытого таймера', () => {
    expect(entryDuration(entry({ kind: 'sleep', endedAt: null }))).toBeNull();
  });

  it('считает разницу', () => {
    expect(entryDuration(entry({ kind: 'sleep', startedAt: 1_000, endedAt: 4_000 }))).toBe(3_000);
  });
});
