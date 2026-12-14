import {
  describeWeekdays,
  EVERY_DAY_MASK,
  isReminderScheduledOn,
  maskForWeekday,
  nextOccurrence,
  WEEKDAYS_MASK,
  WEEKEND_MASK,
} from '../reminders';

describe('маски дней недели', () => {
  it('строит маску для дня', () => {
    expect(maskForWeekday(0)).toBe(1);
    expect(maskForWeekday(6)).toBe(64);
    expect(EVERY_DAY_MASK).toBe(127);
    expect(WEEKDAYS_MASK).toBe(31);
    expect(WEEKEND_MASK).toBe(96);
  });

  it('проверяет, попадает ли дата в расписание', () => {
    const monday = new Date(2026, 11, 14);
    const sunday = new Date(2026, 11, 20);
    expect(isReminderScheduledOn(EVERY_DAY_MASK, monday)).toBe(true);
    expect(isReminderScheduledOn(WEEKEND_MASK, monday)).toBe(false);
    expect(isReminderScheduledOn(WEEKEND_MASK, sunday)).toBe(true);
  });

  it('описывает расписание словами', () => {
    expect(describeWeekdays(EVERY_DAY_MASK)).toBe('Каждый день');
    expect(describeWeekdays(WEEKDAYS_MASK)).toBe('По будням');
    expect(describeWeekdays(WEEKEND_MASK)).toBe('По выходным');
    expect(describeWeekdays(maskForWeekday(0) | maskForWeekday(2))).toBe('Пн, Ср');
    expect(describeWeekdays(0)).toBe('Выключено');
  });
});

describe('nextOccurrence', () => {
  // Понедельник, 14 декабря 2026, 10:00 по локальному времени.
  const mondayMorning = new Date(2026, 11, 14, 10, 0);

  it('возвращает сегодняшнее время, если оно ещё впереди', () => {
    const next = nextOccurrence({ hour: 12, minute: 30, weekdaysMask: EVERY_DAY_MASK }, mondayMorning);
    expect(next).toEqual(new Date(2026, 11, 14, 12, 30));
  });

  it('переносит на завтра, если время прошло', () => {
    const next = nextOccurrence({ hour: 9, minute: 0, weekdaysMask: EVERY_DAY_MASK }, mondayMorning);
    expect(next).toEqual(new Date(2026, 11, 15, 9, 0));
  });

  it('пропускает дни вне маски', () => {
    const next = nextOccurrence({ hour: 9, minute: 0, weekdaysMask: WEEKEND_MASK }, mondayMorning);
    expect(next).toEqual(new Date(2026, 11, 19, 9, 0)); // суббота
  });

  it('не срабатывает ровно в момент времени', () => {
    const next = nextOccurrence({ hour: 10, minute: 0, weekdaysMask: EVERY_DAY_MASK }, mondayMorning);
    expect(next).toEqual(new Date(2026, 11, 15, 10, 0));
  });

  it('возвращает null для пустой маски', () => {
    expect(nextOccurrence({ hour: 9, minute: 0, weekdaysMask: 0 }, mondayMorning)).toBeNull();
  });
});
