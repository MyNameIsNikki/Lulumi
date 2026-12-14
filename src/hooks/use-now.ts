import { useEffect, useState } from 'react';

/**
 * «Сейчас» с обновлением по таймеру.
 *
 * Счётчики «прошло 3 часа» должны идти сами, но обновлять экран каждую секунду
 * незачем: минута — достаточная точность для кормлений и подгузников.
 */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
