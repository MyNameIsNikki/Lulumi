/**
 * Русские склонения: 1 час, 2 часа, 5 часов.
 *
 * Формы передаются в порядке [один, два, много].
 */
export function pluralRu(count: number, forms: [string, string, string]): string {
  const abs = Math.abs(Math.trunc(count));
  const tail100 = abs % 100;
  const tail10 = abs % 10;

  if (tail100 >= 11 && tail100 <= 14) {
    return forms[2];
  }
  if (tail10 === 1) {
    return forms[0];
  }
  if (tail10 >= 2 && tail10 <= 4) {
    return forms[1];
  }
  return forms[2];
}

export const HOUR_FORMS: [string, string, string] = ['час', 'часа', 'часов'];
export const MINUTE_FORMS: [string, string, string] = ['минута', 'минуты', 'минут'];
export const DAY_FORMS: [string, string, string] = ['день', 'дня', 'дней'];
export const MONTH_FORMS: [string, string, string] = ['месяц', 'месяца', 'месяцев'];
export const YEAR_FORMS: [string, string, string] = ['год', 'года', 'лет'];
