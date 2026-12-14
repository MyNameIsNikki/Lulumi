/**
 * Вехи развития до 2 лет.
 *
 * Источники: ориентировочные диапазоны ВОЗ и педиатрических памяток.
 * Широкие окна — норма: дети развиваются неравномерно, а при недоношенности
 * сроки сдвигаются на поправку к возрасту.
 */

export type MilestoneCategory = 'motor' | 'speech' | 'social' | 'self';

export const MILESTONE_CATEGORY_LABELS: Record<MilestoneCategory, string> = {
  motor: 'Движение',
  speech: 'Речь',
  social: 'Общение',
  self: 'Навыки',
};

export interface MilestoneDefinition {
  id: string;
  title: string;
  category: MilestoneCategory;
  /** Нижняя граница окна, месяцев. */
  fromMonth: number;
  /** Верхняя граница окна, месяцев. */
  toMonth: number;
  hint?: string;
}

export const MILESTONES: MilestoneDefinition[] = [
  // 0–3 месяца
  { id: 'holds-head', title: 'Уверенно держит голову', category: 'motor', fromMonth: 2, toMonth: 4 },
  { id: 'tracks-face', title: 'Следит взглядом за лицом и игрушкой', category: 'motor', fromMonth: 0, toMonth: 3 },
  { id: 'smiles-response', title: 'Улыбается в ответ', category: 'social', fromMonth: 1, toMonth: 3 },
  { id: 'coos', title: 'Гулит и издаёт звуки', category: 'speech', fromMonth: 2, toMonth: 4 },
  { id: 'hands-to-mouth', title: 'Тянет руки ко рту', category: 'motor', fromMonth: 2, toMonth: 4 },
  { id: 'calms-on-voice', title: 'Успокаивается на голос взрослого', category: 'social', fromMonth: 0, toMonth: 3 },

  // 3–6 месяцев
  { id: 'rolls-over', title: 'Переворачивается со спины на живот', category: 'motor', fromMonth: 4, toMonth: 6 },
  { id: 'laughs', title: 'Смеётся в голос', category: 'social', fromMonth: 3, toMonth: 5 },
  { id: 'reaches-toys', title: 'Тянется к игрушке и берёт её', category: 'motor', fromMonth: 4, toMonth: 6 },
  { id: 'babbles', title: 'Лепет: «ба-ба», «ма-ма»', category: 'speech', fromMonth: 5, toMonth: 8 },
  { id: 'eats-solids', title: 'Ест прикорм с ложки', category: 'self', fromMonth: 5, toMonth: 8 },

  // 6–12 месяцев
  { id: 'sits-alone', title: 'Сидит без поддержки', category: 'motor', fromMonth: 6, toMonth: 9 },
  { id: 'crawls', title: 'Ползает', category: 'motor', fromMonth: 7, toMonth: 10 },
  { id: 'pulls-up', title: 'Встаёт у опоры', category: 'motor', fromMonth: 8, toMonth: 11 },
  { id: 'pincer-grip', title: 'Берёт мелкий предмет двумя пальцами', category: 'motor', fromMonth: 9, toMonth: 12 },
  { id: 'mama-dada', title: 'Говорит «мама», «папа» осмысленно', category: 'speech', fromMonth: 9, toMonth: 14 },
  { id: 'waves-bye', title: 'Машет «пока»', category: 'social', fromMonth: 8, toMonth: 12 },
  { id: 'plays-peekaboo', title: 'Играет в «ку-ку»', category: 'social', fromMonth: 8, toMonth: 12 },
  { id: 'holds-bottle', title: 'Держит бутылочку или чашку', category: 'self', fromMonth: 8, toMonth: 12 },

  // 12–24 месяца
  { id: 'walks-alone', title: 'Ходит сам без поддержки', category: 'motor', fromMonth: 11, toMonth: 16 },
  { id: 'stacks-blocks', title: 'Ставит кубик на кубик', category: 'motor', fromMonth: 12, toMonth: 18 },
  { id: 'word-count', title: 'Говорит несколько слов', category: 'speech', fromMonth: 12, toMonth: 18 },
  { id: 'points-wants', title: 'Показывает пальцем на желаемое', category: 'social', fromMonth: 10, toMonth: 15 },
  { id: 'spoon-himself', title: 'Пытается есть ложкой сам', category: 'self', fromMonth: 13, toMonth: 20 },
  { id: 'climbs-stairs', title: 'Поднимается по ступенькам с опорой', category: 'motor', fromMonth: 15, toMonth: 22 },
  { id: 'two-word-phrases', title: 'Складывает фразы из двух слов', category: 'speech', fromMonth: 18, toMonth: 26 },
  { id: 'imitates', title: 'Повторяет за взрослыми ежедневные действия', category: 'social', fromMonth: 16, toMonth: 24 },
  { id: 'dry-hints', title: 'Замечает мокрый подгузник', category: 'self', fromMonth: 18, toMonth: 28 },
];

/** Вехи, окно которых пересекается с возрастом ребёнка (в месяцах). */
export function milestonesAroundAge(ageMonths: number): MilestoneDefinition[] {
  return MILESTONES.filter(
    (milestone) => ageMonths >= milestone.fromMonth - 1 && ageMonths <= milestone.toMonth + 1,
  );
}

/** Ближайшие впереди вехи: те, что обычно появляются в следующие 2 месяца. */
export function upcomingMilestones(ageMonths: number, limit = 4): MilestoneDefinition[] {
  return MILESTONES.filter(
    (milestone) => milestone.fromMonth > ageMonths && milestone.fromMonth <= ageMonths + 2,
  ).slice(0, limit);
}
