/**
 * Локальные напоминания через expo-notifications.
 *
 * Ограничения Expo Go: локальные пуши работают, удалённые — нет. На iOS
 * одновременно может быть не больше 64 запланированных уведомлений, поэтому
 * расписание «каждый день» ставится одним daily-триггером, а не семью weekly.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Reminder } from '@/db/types';
import { EVERY_DAY_MASK } from '@/domain/reminders';
import { formatMinutesOfDay } from '@/domain/datetime';

const CHANNEL_ID = 'reminders';

/** Глобальный обработчик: показывать баннер, даже если приложение открыто. */
export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Напоминания',
      // eslint-disable-next-line import/namespace -- enum экспортируется в рантайме, ESLint видит только .d.ts
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 200, 100, 200],
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true },
  });
  return requested.granted;
}

function expoWeekday(weekdayIndexMon0: number): number {
  // expo: 1 — воскресенье, 2 — понедельник … 7 — суббота.
  return ((weekdayIndexMon0 + 1) % 7) + 1;
}

/**
 * Ставит уведомления для напоминания и возвращает идентификаторы,
 * сериализованные в JSON (одно поле в БД — notification_id).
 */
export async function scheduleReminder(reminder: Reminder): Promise<string | null> {
  await cancelReminder(reminder);

  const granted = await ensureNotificationPermission();
  if (!granted) return null;

  const time = formatMinutesOfDay(reminder.hour * 60 + reminder.minute);
  const content = {
    title: reminder.title,
    body: `Пора: ${time}`,
    sound: true,
  } as const;

  const ids: string[] = [];

  if (reminder.weekdaysMask === EVERY_DAY_MASK) {
    const id = await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: reminder.hour,
        minute: reminder.minute,
        channelId: CHANNEL_ID,
      },
    });
    ids.push(id);
  } else {
    for (let weekday = 0; weekday < 7; weekday += 1) {
      if ((reminder.weekdaysMask & (1 << weekday)) === 0) continue;

      const id = await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: expoWeekday(weekday),
          hour: reminder.hour,
          minute: reminder.minute,
          channelId: CHANNEL_ID,
        },
      });
      ids.push(id);
    }
  }

  return ids.length > 0 ? JSON.stringify(ids) : null;
}

/** Снимает все запланированные уведомления напоминания. */
export async function cancelReminder(reminder: Pick<Reminder, 'notificationId'>): Promise<void> {
  if (!reminder.notificationId) return;

  let ids: string[] = [];
  try {
    const parsed = JSON.parse(reminder.notificationId);
    ids = Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
  } catch {
    ids = [reminder.notificationId];
  }

  await Promise.all(
    ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)),
  );
}

/** Тестовое уведомление через 2 секунды — для проверки разрешений. */
export async function sendTestNotification(): Promise<boolean> {
  const granted = await ensureNotificationPermission();
  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: { title: 'Lulumi на связи', body: 'Напоминания настроены.' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
      channelId: CHANNEL_ID,
    },
  });

  return true;
}
