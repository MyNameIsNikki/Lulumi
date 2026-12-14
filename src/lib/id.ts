/**
 * Идентификаторы: сортируемые по времени, короткие, без внешних зависимостей.
 * Формат: <base36 time>-<random base36>. Не UUID, но коллизий в одном устройстве
 * практически не бывает, а сортировка по id даёт стабильный порядок.
 */
export function createId(): string {
  const time = Date.now().toString(36);
  const rand = Math.floor(Math.random() * 36 ** 6)
    .toString(36)
    .padStart(6, '0');
  return `${time}-${rand}`;
}
