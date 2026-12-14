/**
 * Типы данных приложения.
 *
 * Все времена — epoch в миллисекундах (UTC). Локальное время нужно только для
 * отображения, поэтому конвертация живёт в domain/, а не в БД.
 */

export type Sex = 'male' | 'female';

export type EntryKind =
  | 'feeding'
  | 'sleep'
  | 'diaper'
  | 'growth'
  | 'temperature'
  | 'med'
  | 'symptom'
  | 'mood';

export type FeedingMethod = 'breast' | 'bottle' | 'solid';
export type BreastSide = 'left' | 'right' | 'both';
export type BottleContent = 'formula' | 'breastmilk';
export type DiaperKind = 'wet' | 'dirty' | 'mixed';
export type SleepQuality = 'good' | 'ok' | 'restless';

/** Полезная нагрузка записи. Форма зависит от kind. */
export type EntryPayload =
  | { method: 'breast'; side: BreastSide; leftSec?: number; rightSec?: number }
  | { method: 'bottle'; content: BottleContent; volumeMl: number }
  | { method: 'solid'; foods: string[]; amount?: 'taste' | 'half' | 'full' }
  | { quality: SleepQuality; nightWakings: number; location?: 'crib' | 'stroller' | 'parents' }
  | { diaper: DiaperKind; leak?: boolean }
  | { weightKg: number }
  | { heightCm: number }
  | { headCm: number }
  | { celsius: number }
  | { name: string; doseMg?: number; route?: 'oral' | 'rectal' | 'topical' }
  | { symptoms: string[] }
  | { mood: 'happy' | 'calm' | 'fussy' | 'crying' }
  | Record<string, unknown>;

export interface Child {
  id: string;
  name: string;
  sex: Sex;
  /** Дата рождения, YYYY-MM-DD в локальной зоне. */
  birthDate: string;
  /** Недели гестации при рождении; null — доношенный. */
  gestationalWeeks: number | null;
  photoUri: string | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface LogEntry {
  id: string;
  childId: string;
  kind: EntryKind;
  /** Начало события. Для мгновенных записей совпадает с моментом ввода. */
  startedAt: number;
  /** null — событие ещё идёт (таймер активен). */
  endedAt: number | null;
  payload: EntryPayload;
  note: string | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface Reminder {
  id: string;
  childId: string;
  title: string;
  kind: EntryKind | 'custom';
  hour: number;
  minute: number;
  /** Битовая маска дней недели: бит 0 — понедельник. 127 — каждый день. */
  weekdaysMask: number;
  enabled: boolean;
  notificationId: string | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface RoutineBlock {
  id: string;
  childId: string;
  label: string;
  /** Минуты от полуночи. */
  startMin: number;
  endMin: number;
  weekdaysMask: number;
  color: string | null;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface ChecklistItem {
  id: string;
  label: string;
}

export interface Checklist {
  id: string;
  childId: string | null;
  title: string;
  icon: string | null;
  items: ChecklistItem[];
  checked: string[];
  builtinKey: string | null;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface Milestone {
  id: string;
  childId: string;
  defId: string;
  achievedOn: string | null;
  note: string | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface Memory {
  id: string;
  childId: string;
  title: string | null;
  text: string | null;
  photoUris: string[];
  occurredOn: string;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

/** Медкарта ребёнка: одна строка на ребёнка. */
export interface HealthProfile {
  childId: string;
  bloodType: string | null;
  allergies: string[];
  diagnoses: string[];
  medications: string[];
  doctorName: string | null;
  doctorPhone: string | null;
  clinic: string | null;
  insurance: string | null;
  emergencyContact: string | null;
  emergencyPhone: string | null;
  createdAt: number;
  updatedAt: number;
}

/** Отметка о сделанной прививке; defId — ключ из content/vaccinations. */
export interface Vaccination {
  id: string;
  childId: string;
  defId: string;
  doneOn: string | null;
  note: string | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}
