/**
 * Национальный календарь профилактических прививок (Россия), сокращённый
 * до первых лет жизни. Календарь меняется приказами Минздрава, поэтому
 * приложение показывает его как ориентир и всегда просит сверяться с педиатром.
 */

export interface VaccinationDef {
  id: string;
  /** Возраст, с которого прививка делается. */
  ageMonths: number;
  ageLabel: string;
  title: string;
  /** Пояснение мелким шрифтом: что именно вводят и когда. */
  details?: string;
  /** Прививка по эпидпоказаниям или по желанию. */
  optional?: boolean;
}

export const VACCINATIONS: VaccinationDef[] = [
  {
    id: 'hep-b-1',
    ageMonths: 0,
    ageLabel: 'При рождении',
    title: 'Гепатит B — 1-я вакцинация',
    details: 'В первые 24 часа жизни.',
  },
  {
    id: 'bcg',
    ageMonths: 0,
    ageLabel: 'При рождении',
    title: 'Туберкулёз (БЦЖ)',
    details: 'На 3–7-й день жизни.',
  },
  {
    id: 'hep-b-2',
    ageMonths: 1,
    ageLabel: '1 месяц',
    title: 'Гепатит B — 2-я вакцинация',
  },
  {
    id: 'pneumo-1',
    ageMonths: 2,
    ageLabel: '2 месяца',
    title: 'Пневмококковая инфекция — 1-я',
  },
  {
    id: 'akds-1',
    ageMonths: 3,
    ageLabel: '3 месяца',
    title: 'Дифтерия, коклюш, столбняк (АКДС) — 1-я',
  },
  {
    id: 'polio-1',
    ageMonths: 3,
    ageLabel: '3 месяца',
    title: 'Полиомиелит — 1-я',
  },
  {
    id: 'hib-1',
    ageMonths: 3,
    ageLabel: '3 месяца',
    title: 'Гемофильная инфекция — 1-я',
    details: 'Детям из групп риска.',
    optional: true,
  },
  {
    id: 'akds-2',
    ageMonths: 4.5,
    ageLabel: '4,5 месяца',
    title: 'АКДС — 2-я',
  },
  {
    id: 'polio-2',
    ageMonths: 4.5,
    ageLabel: '4,5 месяца',
    title: 'Полиомиелит — 2-я',
  },
  {
    id: 'pneumo-2',
    ageMonths: 4.5,
    ageLabel: '4,5 месяца',
    title: 'Пневмококковая инфекция — 2-я',
  },
  {
    id: 'hib-2',
    ageMonths: 4.5,
    ageLabel: '4,5 месяца',
    title: 'Гемофильная инфекция — 2-я',
    optional: true,
  },
  {
    id: 'akds-3',
    ageMonths: 6,
    ageLabel: '6 месяцев',
    title: 'АКДС — 3-я',
  },
  {
    id: 'polio-3',
    ageMonths: 6,
    ageLabel: '6 месяцев',
    title: 'Полиомиелит — 3-я',
  },
  {
    id: 'hib-3',
    ageMonths: 6,
    ageLabel: '6 месяцев',
    title: 'Гемофильная инфекция — 3-я',
    optional: true,
  },
  {
    id: 'hep-b-3',
    ageMonths: 6,
    ageLabel: '6 месяцев',
    title: 'Гепатит B — 3-я вакцинация',
  },
  {
    id: 'mmr-1',
    ageMonths: 12,
    ageLabel: '12 месяцев',
    title: 'Корь, краснуха, паротит — 1-я',
    details: 'Комбинированная вакцина.',
  },
  {
    id: 'pneumo-booster',
    ageMonths: 15,
    ageLabel: '15 месяцев',
    title: 'Пневмококковая инфекция — ревакцинация',
  },
  {
    id: 'akds-booster-1',
    ageMonths: 18,
    ageLabel: '18 месяцев',
    title: 'АКДС — 1-я ревакцинация',
  },
  {
    id: 'polio-booster-1',
    ageMonths: 18,
    ageLabel: '18 месяцев',
    title: 'Полиомиелит — 1-я ревакцинация',
  },
  {
    id: 'polio-booster-2',
    ageMonths: 20,
    ageLabel: '20 месяцев',
    title: 'Полиомиелит — 2-я ревакцинация',
  },
  {
    id: 'mmr-2',
    ageMonths: 72,
    ageLabel: '6 лет',
    title: 'Корь, краснуха, паротит — ревакцинация',
  },
  {
    id: 'akds-booster-2',
    ageMonths: 78,
    ageLabel: '6–7 лет',
    title: 'АКДС — 2-я ревакцинация',
  },
  {
    id: 'tb-test',
    ageMonths: 72,
    ageLabel: '6 лет',
    title: 'Проба Манту (диагностика туберкулёза)',
    details: 'Это не прививка, а проба. Проводится ежегодно.',
  },
  {
    id: 'bcg-booster',
    ageMonths: 84,
    ageLabel: '7 лет',
    title: 'Туберкулёз (БЦЖ) — ревакцинация',
    details: 'Только при отрицательной пробе Манту.',
    optional: true,
  },
  {
    id: 'akds-booster-3',
    ageMonths: 168,
    ageLabel: '14 лет',
    title: 'АКДС — 3-я ревакцинация',
  },
  {
    id: 'polio-booster-3',
    ageMonths: 168,
    ageLabel: '14 лет',
    title: 'Полиомиелит — 3-я ревакцинация',
  },
];

export const VACCINATION_DISCLAIMER =
  'Календарь ориентировочный: схему и противопоказания определяет педиатр. Приложение не заменяет медицинскую карту.';

/** Прививки, срок которых уже наступил или близок (в пределах 2 месяцев). */
export function dueVaccinations(ageMonths: number): VaccinationDef[] {
  return VACCINATIONS.filter((def) => ageMonths >= def.ageMonths - 2);
}

/** Прививки, которые скоро понадобятся: от 2 месяцев вперёд. */
export function upcomingVaccinations(ageMonths: number, monthsAhead = 3): VaccinationDef[] {
  return VACCINATIONS.filter(
    (def) => def.ageMonths > ageMonths && def.ageMonths <= ageMonths + monthsAhead,
  );
}
