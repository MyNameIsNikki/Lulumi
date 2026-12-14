import * as SQLite from 'expo-sqlite';

import { runMigrations } from './migrations';

type SQLiteDatabase = SQLite.SQLiteDatabase;

const DATABASE_NAME = 'lulumi.db';

let databasePromise: Promise<SQLiteDatabase> | null = null;

/** Возвращает единственное соединение с базой, открывая его при первом вызове. */
export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabase();
  }
  return databasePromise;
}

async function openDatabase(): Promise<SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL');
  await db.execAsync('PRAGMA foreign_keys = ON');
  await runMigrations(db);
  return db;
}

/** Закрыть соединение — используется в тестах и при сбросе данных. */
export async function closeDatabase(): Promise<void> {
  if (!databasePromise) return;
  const db = await databasePromise;
  databasePromise = null;
  await db.closeAsync();
}

export type { SQLiteDatabase };
