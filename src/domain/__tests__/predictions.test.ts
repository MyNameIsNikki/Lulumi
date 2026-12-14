import type { LogEntry } from '@/db/types';
import {
  confidenceLabel,
  isWindowOverdue,
  predictNextFeeding,
  predictSleepWindow,
} from '@/domain/predictions';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

function feeding(at: number): LogEntry {
  return {
    id: `${Math.random()}`,
    childId: 'child',
    kind: 'feeding',
    startedAt: at,
    endedAt: at + 20 * MINUTE,
    payload: { method: 'breast', side: 'left' },
    note: null,
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
  };
}

function sleep(startedAt: number, minutes: number): LogEntry {
  return {
    id: `${Math.random()}`,
    childId: 'child',
    kind: 'sleep',
    startedAt,
    endedAt: startedAt + minutes * MINUTE,
    payload: {},
    note: null,
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
  };
}

const NOW = new Date('2026-12-15T18:00:00').getTime();

describe('прогноз кормления', () => {
  it('без истории не обещает ничего', () => {
    expect(predictNextFeeding([], NOW)).toBeNull();
    expect(predictNextFeeding([feeding(NOW - HOUR)], NOW)).toBeNull();
  });

  it('строит окно по типичному интервалу', () => {
    const entries = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((step) => feeding(NOW - 27 * HOUR + step * 3 * HOUR));
    const window = predictNextFeeding(entries, NOW);
    expect(window).not.toBeNull();
    // Последнее кормление — NOW−3 ч, типичный интервал 3 ч → ожидание около NOW.
    expect(window!.expected).toBeCloseTo(NOW, -6);
    expect(window!.to - window!.from).toBeGreaterThanOrEqual(20 * MINUTE);
    expect(window!.confidence).toBe('high');
    expect(confidenceLabel(window!.confidence)).toContain('похожие');
  });

  it('окно помечается просроченным, если время ушло', () => {
    const entries = [0, 3, 6, 9].map((step) => feeding(NOW - 20 * HOUR + step * HOUR));
    const window = predictNextFeeding(entries, NOW);
    expect(window).not.toBeNull();
    expect(isWindowOverdue(window!, NOW)).toBe(true);
  });
});

describe('прогноз сна', () => {
  it('нужно минимум 4 завершённых сна', () => {
    const entries = [sleep(NOW - 6 * HOUR, 60), sleep(NOW - 4 * HOUR, 60), sleep(NOW - 2 * HOUR, 60)];
    expect(predictSleepWindow(entries, NOW)).toBeNull();
  });

  it('окно считается от последнего пробуждения', () => {
    const entries = [
      sleep(NOW - 8 * HOUR, 60),
      sleep(NOW - 5 * HOUR, 60),
      sleep(NOW - 2 * HOUR, 60),
      sleep(NOW - 40 * MINUTE, 20),
    ];
    const window = predictSleepWindow(entries, NOW);
    expect(window).not.toBeNull();
    // Последнее пробуждение в NOW−20 мин, типичное бодрствование 2 ч → ожидание чуть дальше NOW.
    expect(window!.expected).toBeGreaterThan(NOW);
    expect(window!.from).toBeGreaterThanOrEqual(NOW - 20 * MINUTE);
  });

  it('незавершённый сон не участвует в прогнозе', () => {
    const open: LogEntry = { ...sleep(NOW - 10 * MINUTE, 0), endedAt: null };
    const entries = [sleep(NOW - 6 * HOUR, 60), sleep(NOW - 3 * HOUR, 60), sleep(NOW - HOUR, 60), open];
    expect(predictSleepWindow(entries, NOW)).toBeNull();
  });
});
