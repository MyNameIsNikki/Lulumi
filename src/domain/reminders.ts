/**
 * Напоминания: когда сработает в следующий раз и как описать расписание.
 *
 * Хранится одно время (час:минута) и битовая маска дней недели (бит 0 — понедельник).
 * Реальные пуши планируются в src/lib/notifications.ts на основе этих функций.
 */
import type { Reminder } from '@/db/types';

import { weekdayIndexMon0 } from './datetime';

export const EVERY_DAY_MASK = 0b1111111; // 127
export const WEEKDAYS_MASK = 0b0011111; // пн–пт
export const WEEKEND_MASK = 0b1100000; // сб–вс

const SHORT_DAY_NAMES = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function maskForWeekday(weekday: number): number {
  return 1 << weekday;
}

export function isReminderScheduledOn(mask: number, date: Date): boolean {
  return (mask & maskForWeekday(weekdayIndexMon0(date))) !== 0;
}

type Schedule = Pick<Reminder, 'hour' | 'minute' | 'weekdaysMask'>;

/**
 * Ближайший момент срабатывания после `from` (не включая сам `from`).
 * null — если напоминание выключено на всех днях (маска 0).
 */
export function nextOccurrence(schedule: Schedule, from: Date = new Date()): Date | null {
  if (schedule.weekdaysMask === 0) return null;

  for (let dayOffset = 0; dayOffset <= 7; dayOffset += 1) {
    const candidate = new Date(from);
    candidate.setDate(candidate.getDate() + dayOffset);
    candidate.setHours(schedule.hour, schedule.minute, 0, 0);

    if (candidate.getTime() <= from.getTime()) continue;
    if (!isReminderScheduledOn(schedule.weekdaysMask, candidate)) continue;

    return candidate;
  }

  return null;
}

/** «Каждый день», «По будням», «По выходным», «Пн, Ср, Пт». */
export function describeWeekdays(mask: number): string {
  if (mask === 0) return 'Выключено';
  if (mask === EVERY_DAY_MASK) return 'Каждый день';
  if (mask === WEEKDAYS_MASK) return 'По будням';
  if (mask === WEEKEND_MASK) return 'По выходным';

  const days = SHORT_DAY_NAMES.filter((_, index) => (mask & maskForWeekday(index)) !== 0);
  return days.join(', ');
}

export const WEEKDAY_OPTIONS = SHORT_DAY_NAMES.map((label, index) => ({
  label,
  weekday: index,
  mask: maskForWeekday(index),
}));
