import {
  ageInDays,
  ageParts,
  dayRange,
  formatAge,
  formatDayLabel,
  formatDuration,
  formatDurationShort,
  formatElapsed,
  formatMinutesOfDay,
  formatTime,
  parseDateOnly,
  toDateOnly,
  weekdayIndexMon0,
} from '../datetime';

describe('parseDateOnly / toDateOnly', () => {
  it('не сдвигает дату из-за UTC', () => {
    const date = parseDateOnly('2026-03-01');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(2);
    expect(date.getDate()).toBe(1);
  });

  it('сериализует обратно в YYYY-MM-DD', () => {
    expect(toDateOnly(parseDateOnly('2026-12-09'))).toBe('2026-12-09');
    expect(toDateOnly(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('возраст', () => {
  it('считает полные дни', () => {
    expect(ageInDays('2026-12-01', new Date(2026, 11, 14))).toBe(13);
    expect(ageInDays('2026-12-14', new Date(2026, 11, 14))).toBe(0);
  });

  it('не уходит в минус для будущей даты', () => {
    expect(ageInDays('2027-01-01', new Date(2026, 11, 14))).toBe(0);
  });

  it('раскладывает на месяцы и дни', () => {
    expect(ageParts('2026-09-01', new Date(2026, 11, 14))).toEqual({
      years: 0,
      months: 3,
      days: 13,
    });
    expect(ageParts('2026-11-20', new Date(2026, 11, 14))).toEqual({
      years: 0,
      months: 0,
      days: 24,
    });
    expect(ageParts('2024-06-01', new Date(2026, 11, 14))).toEqual({
      years: 2,
      months: 6,
      days: 13,
    });
  });

  it('пишет возраст по-русски', () => {
    expect(formatAge('2026-09-01', new Date(2026, 11, 14))).toBe('3 месяца 13 дн');
    expect(formatAge('2026-11-20', new Date(2026, 11, 14))).toBe('24 дня');
    expect(formatAge('2024-11-20', new Date(2026, 11, 14))).toBe('2 года');
    expect(formatAge('2025-02-14', new Date(2026, 11, 14))).toBe('1 год 10 мес');
  });
});

describe('длительности', () => {
  it('форматирует часы и минуты', () => {
    expect(formatDuration(0)).toBe('0 с');
    expect(formatDuration(45_000)).toBe('45 с');
    expect(formatDuration(45 * 60_000)).toBe('45 минут');
    expect(formatDuration(60 * 60_000)).toBe('1 час');
    expect(formatDuration(2 * 60 * 60_000)).toBe('2 часа');
    expect(formatDuration(5 * 60 * 60_000)).toBe('5 часов');
    expect(formatDuration(90 * 60_000)).toBe('1 ч 30 мин');
  });

  it('даёт компактный вид для счётчиков', () => {
    expect(formatDurationShort(0)).toBe('0:00');
    expect(formatDurationShort(59_000)).toBe('0:00');
    expect(formatDurationShort(80 * 60_000)).toBe('1:20');
  });

  it('описывает прошедшее время', () => {
    const now = new Date(2026, 11, 14, 12, 0).getTime();
    expect(formatElapsed(now - 30_000, now)).toBe('только что');
    expect(formatElapsed(now - 12 * 60_000, now)).toBe('12 минут назад');
    expect(formatElapsed(now - 2 * 60 * 60_000 - 5 * 60_000, now)).toBe('прошло 2 ч 5 мин');
  });
});

describe('время суток и дни', () => {
  it('форматирует время', () => {
    expect(formatTime(new Date(2026, 11, 14, 7, 5))).toBe('07:05');
    expect(formatMinutesOfDay(8 * 60 + 30)).toBe('08:30');
    expect(formatMinutesOfDay(-30)).toBe('23:30');
  });

  it('подписывает дни', () => {
    const now = new Date(2026, 11, 14);
    expect(formatDayLabel(new Date(2026, 11, 14), now)).toBe('Сегодня');
    expect(formatDayLabel(new Date(2026, 11, 13), now)).toBe('Вчера');
    expect(formatDayLabel(new Date(2026, 11, 15), now)).toBe('Завтра');
    expect(formatDayLabel(new Date(2026, 11, 9), now)).toBe('среда, 9 декабря');
  });

  it('даёт диапазон суток', () => {
    const { since, until } = dayRange(new Date(2026, 11, 14, 15, 30));
    expect(since).toBe(new Date(2026, 11, 14).getTime());
    expect(until).toBe(new Date(2026, 11, 15).getTime());
  });

  it('нумерует дни недели с понедельника', () => {
    expect(weekdayIndexMon0(new Date(2026, 11, 14))).toBe(0);
    expect(weekdayIndexMon0(new Date(2026, 11, 20))).toBe(6);
  });
});
