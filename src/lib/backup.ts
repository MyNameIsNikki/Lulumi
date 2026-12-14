/**
 * Восстановление из резервной копии.
 *
 * Формат файла совпадает с экспортом (`lib/export.ts`): сырые таблицы.
 * Импорт идемпотентен: строки вставляются по id через INSERT OR REPLACE,
 * повторный импорт того же файла не создаёт дублей.
 */
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

import { getDatabase } from '@/db';

type FieldType = 'text' | 'int' | 'json' | 'bool';

interface Field {
  key: string;
  column: string;
  type: FieldType;
}

interface TableSpec {
  key: string;
  table: string;
  fields: Field[];
}

const FIELD = (key: string, type: FieldType, column = camelToSnake(key)): Field => ({
  key,
  type,
  column,
});

function camelToSnake(value: string): string {
  return value.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/** Порядок важен: сначала родительские таблицы (foreign keys). */
const TABLES: TableSpec[] = [
  {
    key: 'children',
    table: 'child',
    fields: [
      FIELD('id', 'text'),
      FIELD('name', 'text'),
      FIELD('sex', 'text'),
      FIELD('birthDate', 'text', 'birth_date'),
      FIELD('gestationalWeeks', 'int', 'gestational_weeks'),
      FIELD('photoUri', 'text', 'photo_uri'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
      FIELD('deletedAt', 'int', 'deleted_at'),
    ],
  },
  {
    key: 'entries',
    table: 'log_entry',
    fields: [
      FIELD('id', 'text'),
      FIELD('childId', 'text', 'child_id'),
      FIELD('kind', 'text'),
      FIELD('startedAt', 'int', 'started_at'),
      FIELD('endedAt', 'int', 'ended_at'),
      FIELD('payload', 'json'),
      FIELD('note', 'text'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
      FIELD('deletedAt', 'int', 'deleted_at'),
    ],
  },
  {
    key: 'reminders',
    table: 'reminder',
    fields: [
      FIELD('id', 'text'),
      FIELD('childId', 'text', 'child_id'),
      FIELD('title', 'text'),
      FIELD('kind', 'text'),
      FIELD('hour', 'int'),
      FIELD('minute', 'int'),
      FIELD('weekdaysMask', 'int', 'weekdays_mask'),
      FIELD('enabled', 'bool'),
      FIELD('notificationId', 'text', 'notification_id'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
      FIELD('deletedAt', 'int', 'deleted_at'),
    ],
  },
  {
    key: 'routine',
    table: 'routine_block',
    fields: [
      FIELD('id', 'text'),
      FIELD('childId', 'text', 'child_id'),
      FIELD('label', 'text'),
      FIELD('startMin', 'int', 'start_min'),
      FIELD('endMin', 'int', 'end_min'),
      FIELD('weekdaysMask', 'int', 'weekdays_mask'),
      FIELD('color', 'text'),
      FIELD('sortOrder', 'int', 'sort_order'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
      FIELD('deletedAt', 'int', 'deleted_at'),
    ],
  },
  {
    key: 'checklists',
    table: 'checklist',
    fields: [
      FIELD('id', 'text'),
      FIELD('childId', 'text', 'child_id'),
      FIELD('title', 'text'),
      FIELD('icon', 'text'),
      FIELD('items', 'json'),
      FIELD('checked', 'json'),
      FIELD('builtinKey', 'text', 'builtin_key'),
      FIELD('sortOrder', 'int', 'sort_order'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
      FIELD('deletedAt', 'int', 'deleted_at'),
    ],
  },
  {
    key: 'milestones',
    table: 'milestone',
    fields: [
      FIELD('id', 'text'),
      FIELD('childId', 'text', 'child_id'),
      FIELD('defId', 'text', 'def_id'),
      FIELD('achievedOn', 'text', 'achieved_on'),
      FIELD('note', 'text'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
      FIELD('deletedAt', 'int', 'deleted_at'),
    ],
  },
  {
    key: 'memories',
    table: 'memory',
    fields: [
      FIELD('id', 'text'),
      FIELD('childId', 'text', 'child_id'),
      FIELD('title', 'text'),
      FIELD('text', 'text'),
      FIELD('photoUris', 'json', 'photo_uris'),
      FIELD('occurredOn', 'text', 'occurred_on'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
      FIELD('deletedAt', 'int', 'deleted_at'),
    ],
  },
  {
    key: 'health',
    table: 'health_profile',
    fields: [
      FIELD('childId', 'text', 'child_id'),
      FIELD('bloodType', 'text', 'blood_type'),
      FIELD('allergies', 'json'),
      FIELD('diagnoses', 'json'),
      FIELD('medications', 'json'),
      FIELD('doctorName', 'text', 'doctor_name'),
      FIELD('doctorPhone', 'text', 'doctor_phone'),
      FIELD('clinic', 'text'),
      FIELD('insurance', 'text'),
      FIELD('emergencyContact', 'text', 'emergency_contact'),
      FIELD('emergencyPhone', 'text', 'emergency_phone'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
    ],
  },
  {
    key: 'vaccinations',
    table: 'vaccination',
    fields: [
      FIELD('id', 'text'),
      FIELD('childId', 'text', 'child_id'),
      FIELD('defId', 'text', 'def_id'),
      FIELD('doneOn', 'text', 'done_on'),
      FIELD('note', 'text'),
      FIELD('createdAt', 'int', 'created_at'),
      FIELD('updatedAt', 'int', 'updated_at'),
      FIELD('deletedAt', 'int', 'deleted_at'),
    ],
  },
];

export interface ImportSummary {
  children: number;
  entries: number;
  reminders: number;
  routine: number;
  checklists: number;
  milestones: number;
  memories: number;
  health: number;
  vaccinations: number;
}

export async function pickBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', 'application/octet-stream'],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled) return null;
  return result.assets[0]?.uri ?? null;
}

function toSqlValue(value: unknown, type: FieldType): string | number | null {
  if (value === undefined || value === null) return null;
  switch (type) {
    case 'json':
      return typeof value === 'string' ? value : JSON.stringify(value);
    case 'bool':
      return value ? 1 : 0;
    case 'int':
      return typeof value === 'number' ? value : Number(value);
    default:
      return String(value);
  }
}

export async function importBackup(uri: string): Promise<ImportSummary> {
  const text = await new File(uri).text();
  const payload = JSON.parse(text) as Record<string, unknown>;

  if (payload.app !== 'lulumi') {
    throw new Error('Файл не похож на резервную копию Lulumi');
  }

  const db = await getDatabase();
  const summary: ImportSummary = {
    children: 0,
    entries: 0,
    reminders: 0,
    routine: 0,
    checklists: 0,
    milestones: 0,
    memories: 0,
    health: 0,
    vaccinations: 0,
  };

  await db.withTransactionAsync(async () => {
    for (const spec of TABLES) {
      const rows = payload[spec.key];
      if (!Array.isArray(rows)) continue;

      const columns = spec.fields.map((field) => field.column);
      const placeholders = columns.map(() => '?').join(', ');
      const sql = `INSERT OR REPLACE INTO ${spec.table} (${columns.join(', ')}) VALUES (${placeholders})`;

      for (const row of rows as Record<string, unknown>[]) {
        if (!row || typeof row !== 'object') continue;
        const values = spec.fields.map((field) => toSqlValue(row[field.key], field.type));
        await db.runAsync(sql, ...(values as (string | number | null)[]));
        summary[spec.key as keyof ImportSummary] += 1;
      }
    }
  });

  return summary;
}

/** Полное удаление всех записей (не только отметка deleted_at). */
export async function wipeAllData(): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM vaccination;
      DELETE FROM health_profile;
      DELETE FROM memory;
      DELETE FROM milestone;
      DELETE FROM checklist;
      DELETE FROM routine_block;
      DELETE FROM reminder;
      DELETE FROM log_entry;
      DELETE FROM child;
      DELETE FROM app_setting;
    `);
  });
}
