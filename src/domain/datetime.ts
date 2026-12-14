/**
 * Работа с датами и длительностями.
 *
 * Все входные времена — epoch ms. Даты рождения и воспоминаний — строки
 * YYYY-MM-DD в локальной зоне (в БД хранится только день, без времени).
 */
import { differenceInCalendarDays, format, isSameDay, startOfDay } from 'date-fns';
import { ru } from 'date-fns/locale';

import { DAY_FORMS, HOUR_FORMS, MINUTE_FORMS, MONTH_FORMS, YEAR_FORMS, pluralRu } from './plural';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** Парсит YYYY-MM-DD как локальную дату (а не UTC, как делает new Date(str)). */
export function parseDateOnly(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Локальная дата в формате YYYY-MM-DD. */
export function toDateOnly(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Сколько полных дней прошло с даты рождения (может быть 0). */
export function ageInDays(birthDate: string, at: Date = new Date()): number {
  return Math.max(0, differenceInCalendarDays(at, parseDateOnly(birthDate)));
}

export interface AgeParts {
  years: number;
  months: number;
  days: number;
}

/** Возраст, разложенный на годы/месяцы/дни. */
export function ageParts(birthDate: string, at: Date = new Date()): AgeParts {
  const birth = parseDateOnly(birthDate);
  if (at < birth) {
    return { years: 0, months: 0, days: 0 };
  }

  let years = at.getFullYear() - birth.getFullYear();
  let months = at.getMonth() - birth.getMonth();
  let days = at.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const daysInPrevMonth = new Date(at.getFullYear(), at.getMonth(), 0).getDate();
    days += daysInPrevMonth;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  // Ребёнку меньше месяца: заём месяцев уводит годы в минус, проще считать дни.
  if (years < 0) {
    return { years: 0, months: 0, days: Math.max(0, differenceInCalendarDays(at, birth)) };
  }

  return { years, months, days };
}

/**
 * Человеческий возраст: «2 мес 5 дн», «1 г 3 мес», «18 дн».
 * Для младенцев месяцы важнее дней, поэтому дни показываем только до года.
 */
export function formatAge(birthDate: string, at: Date = new Date()): string {
  const { years, months, days } = ageParts(birthDate, at);

  if (years > 0) {
    const monthPart = months > 0 ? ` ${months} мес` : '';
    return `${years} ${pluralRu(years, YEAR_FORMS)}${monthPart}`;
  }
  if (months > 0) {
    const dayPart = days > 0 && months < 6 ? ` ${days} дн` : '';
    return `${months} ${pluralRu(months, MONTH_FORMS)}${dayPart}`;
  }
  return `${days} ${pluralRu(days, DAY_FORMS)}`;
}

/** Длительность: «1 ч 20 мин», «45 мин», «40 с». */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  if (total < 60) {
    return `${total} с`;
  }

  const totalMinutes = Math.floor(total / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} ${pluralRu(minutes, MINUTE_FORMS)}`;
  }
  if (minutes === 0) {
    return `${hours} ${pluralRu(hours, HOUR_FORMS)}`;
  }
  return `${hours} ч ${minutes} мин`;
}

/** Длительность в компактном виде для счётчиков: «1:20», «0:45». */
export function formatDurationShort(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / MINUTE));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}:${String(minutes).padStart(2, '0')}`;
}

/** «прошло 2 ч 5 мин», «12 мин назад», «только что». */
export function formatElapsed(then: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - then);
  if (diff < MINUTE) {
    return 'только что';
  }
  if (diff < HOUR) {
    const minutes = Math.floor(diff / MINUTE);
    return `${minutes} ${pluralRu(minutes, MINUTE_FORMS)} назад`;
  }
  return `прошло ${formatDuration(diff)}`;
}

/** Время суток: «14:32». */
export function formatTime(at: number | Date): string {
  return format(at, 'HH:mm');
}

/** Минуты от полуночи → «08:30». */
export function formatMinutesOfDay(minutes: number): string {
  const safe = ((Math.trunc(minutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(safe / 60);
  const mm = safe % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** «Сегодня», «Вчера», «вторник, 9 декабря». */
export function formatDayLabel(at: number | Date, now: Date = new Date()): string {
  const date = typeof at === 'number' ? new Date(at) : at;
  const diff = differenceInCalendarDays(now, date);

  if (diff === 0) return 'Сегодня';
  if (diff === 1) return 'Вчера';
  if (diff === -1) return 'Завтра';
  return format(date, 'EEEE, d MMMM', { locale: ru });
}

/** Ключ группировки по дню (локальная полночь в ms). */
export function dayKey(at: number | Date): number {
  return startOfDay(typeof at === 'number' ? new Date(at) : at).getTime();
}

/** Порядковый номер дня недели, где понедельник = 0 (для weekdaysMask). */
export function weekdayIndexMon0(date: Date = new Date()): number {
  return (date.getDay() + 6) % 7;
}

export function isSameLocalDay(a: number | Date, b: number | Date): boolean {
  return isSameDay(typeof a === 'number' ? new Date(a) : a, typeof b === 'number' ? new Date(b) : b);
}

/** Начало и конец суток для переданного момента. */
export function dayRange(at: number | Date): { since: number; until: number } {
  const start = startOfDay(typeof at === 'number' ? new Date(at) : at);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { since: start.getTime(), until: end.getTime() };
}
