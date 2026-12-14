import type { Href } from 'expo-router';

/**
 * Строковые пути для router.push.
 *
 * Типизированные маршруты Expo Router генерируются только при запуске дев-сервера;
 * в CI и до первого старта union путей пуст, поэтому приводим тип явно.
 */
export function route(path: string): Href {
  return path as unknown as Href;
}
