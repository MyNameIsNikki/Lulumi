import { assessGrowth, growthAgeDays, growthPoints, growthReference } from '../growth';

const child = {
  id: 'c1',
  name: 'Мия',
  sex: 'female' as const,
  birthDate: '2026-09-01',
  gestationalWeeks: null,
  photoUri: null,
  createdAt: 0,
  updatedAt: 0,
  deletedAt: null,
};

describe('growthAgeDays', () => {
  it('для доношенного ребёнка совпадает с обычным возрастом', () => {
    expect(growthAgeDays(child, new Date(2026, 11, 14))).toBe(104);
  });

  it('для недоношенного вычитает недостающие недели', () => {
    expect(growthAgeDays({ ...child, gestationalWeeks: 30 }, new Date(2026, 11, 14))).toBe(34);
  });

  it('не уходит в минус для очень недоношенных', () => {
    expect(growthAgeDays({ ...child, gestationalWeeks: 24 }, new Date(2026, 11, 14))).toBe(0);
  });
});

describe('growthPoints', () => {
  it('разбирает записи по метрикам и сортирует по времени', () => {
    const entries = [
      {
        id: '1',
        childId: 'c1',
        kind: 'growth' as const,
        startedAt: new Date(2026, 10, 1).getTime(),
        endedAt: null,
        payload: { weightKg: 6.8, heightCm: 64 },
        note: null,
        createdAt: 0,
        updatedAt: 0,
        deletedAt: null,
      },
      {
        id: '2',
        childId: 'c1',
        kind: 'growth' as const,
        startedAt: new Date(2026, 9, 1).getTime(),
        endedAt: null,
        payload: { weightKg: 6.1, headCm: 41 },
        note: null,
        createdAt: 0,
        updatedAt: 0,
        deletedAt: null,
      },
      {
        id: '3',
        childId: 'c1',
        kind: 'sleep' as const,
        startedAt: 0,
        endedAt: null,
        payload: {},
        note: null,
        createdAt: 0,
        updatedAt: 0,
        deletedAt: null,
      },
    ];

    const points = growthPoints(child, entries);
    expect(points.weight.map((p) => p.value)).toEqual([6.1, 6.8]);
    expect(points.height).toHaveLength(1);
    expect(points.head).toHaveLength(1);
    expect(points.weight[0].ageDays).toBe(30);
  });
});

describe('growthReference', () => {
  it('строит три линии ВОЗ с точками по неделям', () => {
    const data = growthReference('weight', 'female', 90);
    expect(data.lines).toHaveLength(3);
    expect(data.lines.map((l) => l.zScore)).toEqual([-2, 0, 2]);
    for (const line of data.lines) {
      expect(line.points.length).toBeGreaterThan(10);
      expect(line.points[0].ageDays).toBe(0);
    }
    // Медиана выше нижней границы, верхняя — выше медианы.
    const [low, median, high] = data.lines;
    expect(median.points[5].value).toBeGreaterThan(low.points[5].value);
    expect(high.points[5].value).toBeGreaterThan(median.points[5].value);
  });
});

describe('assessGrowth', () => {
  it('оценивает значение в пределах нормы', () => {
    const result = assessGrowth('weight', 'female', 6.4, 104);
    expect(result).not.toBeNull();
    expect(Math.abs(result!.zScore)).toBeLessThanOrEqual(2);
    expect(result!.label).toBe('в типичном диапазоне');
  });

  it('мягко описывает выраженное отклонение', () => {
    const result = assessGrowth('weight', 'female', 4.0, 104);
    expect(result).not.toBeNull();
    expect(result!.zScore).toBeLessThan(-2);
    expect(result!.label).toContain('ниже типичного диапазона');
  });

  it('возвращает null вне диапазона таблицы', () => {
    expect(assessGrowth('weight', 'female', 12, 4000)).toBeNull();
  });
});
