import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Миграции применяются последовательно. Индекс массива + 1 = версия схемы,
 * которая пишется в PRAGMA user_version. Никогда не редактируйте применённую
 * миграцию — только добавляйте новую в конец.
 */
export const migrations: string[] = [
  // v1 — базовая схема
  `
  CREATE TABLE child (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    sex TEXT NOT NULL,
    birth_date TEXT NOT NULL,
    gestational_weeks INTEGER,
    photo_uri TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );

  CREATE TABLE log_entry (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES child(id),
    kind TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    ended_at INTEGER,
    payload TEXT NOT NULL DEFAULT '{}',
    note TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );
  CREATE INDEX idx_log_child_started ON log_entry(child_id, started_at DESC);
  CREATE INDEX idx_log_kind ON log_entry(child_id, kind, started_at DESC);

  CREATE TABLE reminder (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES child(id),
    title TEXT NOT NULL,
    kind TEXT NOT NULL,
    hour INTEGER NOT NULL,
    minute INTEGER NOT NULL,
    weekdays_mask INTEGER NOT NULL DEFAULT 127,
    enabled INTEGER NOT NULL DEFAULT 1,
    notification_id TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );

  CREATE TABLE routine_block (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES child(id),
    label TEXT NOT NULL,
    start_min INTEGER NOT NULL,
    end_min INTEGER NOT NULL,
    weekdays_mask INTEGER NOT NULL DEFAULT 127,
    color TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );

  CREATE TABLE checklist (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT,
    title TEXT NOT NULL,
    icon TEXT,
    items TEXT NOT NULL DEFAULT '[]',
    checked TEXT NOT NULL DEFAULT '[]',
    builtin_key TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );

  CREATE TABLE milestone (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES child(id),
    def_id TEXT NOT NULL,
    achieved_on TEXT,
    note TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );
  CREATE UNIQUE INDEX idx_milestone_unique ON milestone(child_id, def_id);

  CREATE TABLE memory (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES child(id),
    title TEXT,
    text TEXT,
    photo_uris TEXT NOT NULL DEFAULT '[]',
    occurred_on TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );
  CREATE INDEX idx_memory_child ON memory(child_id, occurred_on DESC);
  `,
  // v2 — настройки приложения (активный ребёнок, флаги онбординга)
  `
  CREATE TABLE app_setting (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
  `,
  // v3 — здоровье: медкарта, календарь прививок, прививки
  `
  CREATE TABLE health_profile (
    child_id TEXT PRIMARY KEY NOT NULL REFERENCES child(id),
    blood_type TEXT,
    allergies TEXT NOT NULL DEFAULT '[]',
    diagnoses TEXT NOT NULL DEFAULT '[]',
    medications TEXT NOT NULL DEFAULT '[]',
    doctor_name TEXT,
    doctor_phone TEXT,
    clinic TEXT,
    insurance TEXT,
    emergency_contact TEXT,
    emergency_phone TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE vaccination (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL REFERENCES child(id),
    def_id TEXT NOT NULL,
    done_on TEXT,
    note TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  );
  CREATE UNIQUE INDEX idx_vaccination_unique ON vaccination(child_id, def_id);
  `,
];

export const DATABASE_VERSION = migrations.length;

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let current = row?.user_version ?? 0;

  if (current > DATABASE_VERSION) {
    // База новее приложения — не трогаем, чтобы не потерять данные.
    return;
  }

  while (current < DATABASE_VERSION) {
    const sql = migrations[current];
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
    });
    current += 1;
    await db.execAsync(`PRAGMA user_version = ${current}`);
  }
}
