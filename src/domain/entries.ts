/**
 * Производные данные из потока записей: заголовки, длительности, статистика дня.
 *
 * Здесь нет React и обращений к БД — только чистые функции, которые легко тестировать.
 */
import type {
  BreastSide,
  DiaperKind,
  EntryKind,
  EntryPayload,
  LogEntry,
  SleepQuality,
} from '@/db/types';

import { formatDuration } from './datetime';
import { pluralRu } from './plural';

const KIND_LABELS: Record<EntryKind, string> = {
  feeding: 'Кормление',
  sleep: 'Сон',
  diaper: 'Подгузник',
  growth: 'Рост и вес',
  temperature: 'Температура',
  med: 'Лекарство',
  symptom: 'Самочувствие',
  mood: 'Настроение',
};

export function entryKindLabel(kind: EntryKind): string {
  return KIND_LABELS[kind];
}

const BREAST_SIDE_LABELS: Record<BreastSide, string> = {
  left: 'левая грудь',
  right: 'правая грудь',
  both: 'обе груди',
};

const SLEEP_QUALITY_LABELS: Record<SleepQuality, string> = {
  good: 'хороший сон',
  ok: 'так себе',
  restless: 'беспокойный',
};

const DIAPER_LABELS: Record<DiaperKind, string> = {
  wet: 'мокрый',
  dirty: 'грязный',
  mixed: 'мокрый и грязный',
};

/** Длительность сна/кормления в мс; null — запись без интервала. */
export function entryDuration(entry: LogEntry): number | null {
  if (entry.endedAt === null) return null;
  return Math.max(0, entry.endedAt - entry.startedAt);
}

/** Запись ещё идёт (активный таймер). */
export function isEntryRunning(entry: LogEntry): boolean {
  return entry.endedAt === null;
}

function payloadAs<T>(payload: EntryPayload): Partial<T> {
  return payload as unknown as Partial<T>;
}

interface BreastPayload {
  side: BreastSide;
  leftSec?: number;
  rightSec?: number;
}
interface BottlePayload {
  content: string;
  volumeMl: number;
}
interface SolidPayload {
  foods: string[];
  amount?: string;
}
interface SleepPayload {
  quality: SleepQuality;
  nightWakings: number;
}
interface DiaperPayload {
  diaper: DiaperKind;
  leak?: boolean;
}
interface TempPayload {
  celsius: number;
}
interface GrowthPayload {
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
}

/** Короткое описание записи без времени: «120 мл», «обе груди», «мокрый». */
export function entrySummary(entry: LogEntry): string {
  switch (entry.kind) {
    case 'feeding': {
      const breast = payloadAs<BreastPayload & { method?: string }>(entry.payload);
      if (breast.method === 'breast') {
        const side = breast.side ? BREAST_SIDE_LABELS[breast.side] : 'грудь';
        const seconds = (breast.leftSec ?? 0) + (breast.rightSec ?? 0);
        return seconds > 0 ? `${side} · ${formatDuration(seconds * 1000)}` : side;
      }
      const bottle = payloadAs<BottlePayload & { method?: string }>(entry.payload);
      if (bottle.method === 'bottle') {
        const content = bottle.content === 'breastmilk' ? 'сцеженное' : 'смесь';
        return `${content} · ${bottle.volumeMl} мл`;
      }
      const solid = payloadAs<SolidPayload & { method?: string }>(entry.payload);
      if (solid.method === 'solid') {
        const foods = solid.foods?.filter(Boolean).join(', ');
        return foods ? foods : 'прикорм';
      }
      return 'кормление';
    }
    case 'sleep': {
      const duration = entryDuration(entry);
      const sleep = payloadAs<SleepPayload>(entry.payload);
      const quality = sleep.quality ? SLEEP_QUALITY_LABELS[sleep.quality] : null;
      if (entry.endedAt === null) return 'идёт сейчас';
      const length = duration === null ? '' : formatDuration(duration);
      return quality ? `${length} · ${quality}` : length;
    }
    case 'diaper': {
      const diaper = payloadAs<DiaperPayload>(entry.payload);
      const label = diaper.diaper ? DIAPER_LABELS[diaper.diaper] : 'подгузник';
      return diaper.leak ? `${label} · протёк` : label;
    }
    case 'growth': {
      const growth = payloadAs<GrowthPayload>(entry.payload);
      const parts: string[] = [];
      if (typeof growth.weightKg === 'number') parts.push(`${growth.weightKg} кг`);
      if (typeof growth.heightCm === 'number') parts.push(`${growth.heightCm} см`);
      if (typeof growth.headCm === 'number') parts.push(`голова ${growth.headCm} см`);
      return parts.join(' · ') || 'рост и вес';
    }
    case 'temperature': {
      const temp = payloadAs<TempPayload>(entry.payload);
      return typeof temp.celsius === 'number' ? `${temp.celsius.toFixed(1)} °C` : 'температура';
    }
    case 'med': {
      const med = payloadAs<{ name?: string; doseMg?: number }>(entry.payload);
      if (!med.name) return 'лекарство';
      return typeof med.doseMg === 'number' ? `${med.name} · ${med.doseMg} мг` : med.name;
    }
    case 'symptom': {
      const symptom = payloadAs<{ symptoms?: string[] }>(entry.payload);
      const list = symptom.symptoms?.filter(Boolean).join(', ');
      return list || 'самочувствие';
    }
    case 'mood': {
      const mood = payloadAs<{ mood?: string }>(entry.payload);
      const labels: Record<string, string> = {
        happy: 'весёлое',
        calm: 'спокойное',
        fussy: 'капризное',
        crying: 'плачет',
      };
      return mood.mood ? (labels[mood.mood] ?? mood.mood) : 'настроение';
    }
    default:
      return '';
  }
}

export interface DayStats {
  feedings: number;
  breastMinutes: number;
  bottleMl: number;
  sleepMs: number;
  sleeps: number;
  diapers: number;
  wetDiapers: number;
  dirtyDiapers: number;
  /** Начало последнего кормления — для счётчика «прошло N часов». */
  lastFeedingAt: number | null;
  lastDiaperAt: number | null;
  lastSleepEndAt: number | null;
  /** Активный сон: время начала, если сейчас идёт. */
  sleepStartedAt: number | null;
  /** Активное кормление: время начала, если сейчас идёт. */
  feedingStartedAt: number | null;
}

/** Статистика по набору записей (обычно — за сутки). */
export function summarize(entries: LogEntry[]): DayStats {
  const stats: DayStats = {
    feedings: 0,
    breastMinutes: 0,
    bottleMl: 0,
    sleepMs: 0,
    sleeps: 0,
    diapers: 0,
    wetDiapers: 0,
    dirtyDiapers: 0,
    lastFeedingAt: null,
    lastDiaperAt: null,
    lastSleepEndAt: null,
    sleepStartedAt: null,
    feedingStartedAt: null,
  };

  for (const entry of entries) {
    switch (entry.kind) {
      case 'feeding': {
        stats.feedings += 1;
        stats.lastFeedingAt = Math.max(stats.lastFeedingAt ?? 0, entry.startedAt);

        const payload = payloadAs<
          BreastPayload & BottlePayload & { method?: string }
        >(entry.payload);
        if (payload.method === 'breast') {
          const seconds = (payload.leftSec ?? 0) + (payload.rightSec ?? 0);
          stats.breastMinutes += Math.round(seconds / 60);
        }
        if (payload.method === 'bottle' && typeof payload.volumeMl === 'number') {
          stats.bottleMl += payload.volumeMl;
        }
        if (entry.endedAt === null) {
          stats.feedingStartedAt = entry.startedAt;
        }
        break;
      }
      case 'sleep': {
        stats.sleeps += 1;
        const duration = entryDuration(entry);
        if (duration !== null) {
          stats.sleepMs += duration;
          stats.lastSleepEndAt = Math.max(stats.lastSleepEndAt ?? 0, entry.endedAt!);
        } else {
          stats.sleepStartedAt = entry.startedAt;
        }
        break;
      }
      case 'diaper': {
        stats.diapers += 1;
        stats.lastDiaperAt = Math.max(stats.lastDiaperAt ?? 0, entry.startedAt);
        const payload = payloadAs<DiaperPayload>(entry.payload);
        if (payload.diaper === 'wet') stats.wetDiapers += 1;
        if (payload.diaper === 'dirty') stats.dirtyDiapers += 1;
        if (payload.diaper === 'mixed') {
          stats.wetDiapers += 1;
          stats.dirtyDiapers += 1;
        }
        break;
      }
      default:
        break;
    }
  }

  return stats;
}

/** Текст-сводка дня для дашборда: «5 кормлений · 2 ч 10 мин сна · 6 подгузников». */
export function dayStatsLine(stats: DayStats): string {
  const parts: string[] = [];

  if (stats.feedings > 0) {
    parts.push(
      `${stats.feedings} ${pluralRu(stats.feedings, ['кормление', 'кормления', 'кормлений'])}`,
    );
  }
  if (stats.sleepMs > 0) {
    parts.push(formatDuration(stats.sleepMs));
  }
  if (stats.diapers > 0) {
    parts.push(
      `${stats.diapers} ${pluralRu(stats.diapers, ['подгузник', 'подгузника', 'подгузников'])}`,
    );
  }

  return parts.length > 0 ? parts.join(' · ') : 'Пока нет записей';
}
