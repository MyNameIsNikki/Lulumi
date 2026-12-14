import {
  VACCINATIONS,
  dueVaccinations,
  upcomingVaccinations,
} from '@/content/vaccinations';

describe('календарь прививок', () => {
  it('содержит прививки новорождённого и ревакцинации', () => {
    expect(VACCINATIONS.some((def) => def.id === 'bcg')).toBe(true);
    expect(VACCINATIONS.some((def) => def.id === 'mmr-1')).toBe(true);
    expect(VACCINATIONS.every((def) => def.title.length > 0)).toBe(true);
  });

  it('не показывает прививки задолго до возраста', () => {
    const due = dueVaccinations(0);
    expect(due.every((def) => def.ageMonths <= 2)).toBe(true);
  });

  it('учитывает прививки в пределах двух месяцев', () => {
    const due = dueVaccinations(3);
    const ids = due.map((def) => def.id);
    expect(ids).toContain('pneumo-1');
    expect(ids).toContain('akds-1');
    expect(ids).not.toContain('mmr-1');
  });

  it('подсказывает ближайшие прививки на три месяца вперёд', () => {
    const upcoming = upcomingVaccinations(3);
    const ids = upcoming.map((def) => def.id);
    expect(ids).toContain('akds-2');
    expect(ids).toContain('hep-b-3');
    expect(ids).not.toContain('bcg');
  });
});
