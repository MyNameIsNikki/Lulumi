import { getDatabase } from './index';
import type {
  Checklist,
  ChecklistItem,
  Child,
  EntryKind,
  EntryPayload,
  HealthProfile,
  LogEntry,
  Memory,
  Milestone,
  Reminder,
  RoutineBlock,
  Sex,
  Vaccination,
} from './types';
import { createId } from '@/lib/id';

// ---------------------------------------------------------------------------
// Мапперы: snake_case в БД → camelCase в приложении.
// ---------------------------------------------------------------------------

interface ChildRow {
  id: string;
  name: string;
  sex: string;
  birth_date: string;
  gestational_weeks: number | null;
  photo_uri: string | null;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

interface EntryRow {
  id: string;
  child_id: string;
  kind: string;
  started_at: number;
  ended_at: number | null;
  payload: string;
  note: string | null;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

interface ReminderRow {
  id: string;
  child_id: string;
  title: string;
  kind: string;
  hour: number;
  minute: number;
  weekdays_mask: number;
  enabled: number;
  notification_id: string | null;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

interface RoutineRow {
  id: string;
  child_id: string;
  label: string;
  start_min: number;
  end_min: number;
  weekdays_mask: number;
  color: string | null;
  sort_order: number;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

interface ChecklistRow {
  id: string;
  child_id: string | null;
  title: string;
  icon: string | null;
  items: string;
  checked: string;
  builtin_key: string | null;
  sort_order: number;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

interface MilestoneRow {
  id: string;
  child_id: string;
  def_id: string;
  achieved_on: string | null;
  note: string | null;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

interface MemoryRow {
  id: string;
  child_id: string;
  title: string | null;
  text: string | null;
  photo_uris: string;
  occurred_on: string;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

function safeParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

const toChild = (row: ChildRow): Child => ({
  id: row.id,
  name: row.name,
  sex: row.sex as Sex,
  birthDate: row.birth_date,
  gestationalWeeks: row.gestational_weeks,
  photoUri: row.photo_uri,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const toEntry = (row: EntryRow): LogEntry => ({
  id: row.id,
  childId: row.child_id,
  kind: row.kind as EntryKind,
  startedAt: row.started_at,
  endedAt: row.ended_at,
  payload: safeParse<EntryPayload>(row.payload, {}),
  note: row.note,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const toReminder = (row: ReminderRow): Reminder => ({
  id: row.id,
  childId: row.child_id,
  title: row.title,
  kind: row.kind as Reminder['kind'],
  hour: row.hour,
  minute: row.minute,
  weekdaysMask: row.weekdays_mask,
  enabled: row.enabled === 1,
  notificationId: row.notification_id,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const toRoutineBlock = (row: RoutineRow): RoutineBlock => ({
  id: row.id,
  childId: row.child_id,
  label: row.label,
  startMin: row.start_min,
  endMin: row.end_min,
  weekdaysMask: row.weekdays_mask,
  color: row.color,
  sortOrder: row.sort_order,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const toChecklist = (row: ChecklistRow): Checklist => ({
  id: row.id,
  childId: row.child_id,
  title: row.title,
  icon: row.icon,
  items: safeParse<ChecklistItem[]>(row.items, []),
  checked: safeParse<string[]>(row.checked, []),
  builtinKey: row.builtin_key,
  sortOrder: row.sort_order,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const toMilestone = (row: MilestoneRow): Milestone => ({
  id: row.id,
  childId: row.child_id,
  defId: row.def_id,
  achievedOn: row.achieved_on,
  note: row.note,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const toMemory = (row: MemoryRow): Memory => ({
  id: row.id,
  childId: row.child_id,
  title: row.title,
  text: row.text,
  photoUris: safeParse<string[]>(row.photo_uris, []),
  occurredOn: row.occurred_on,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

// ---------------------------------------------------------------------------
// Дети
// ---------------------------------------------------------------------------

export interface CreateChildInput {
  name: string;
  sex: Sex;
  birthDate: string;
  gestationalWeeks?: number | null;
  photoUri?: string | null;
}

export async function createChild(input: CreateChildInput): Promise<Child> {
  const db = await getDatabase();
  const now = Date.now();
  const child: Child = {
    id: createId(),
    name: input.name.trim(),
    sex: input.sex,
    birthDate: input.birthDate,
    gestationalWeeks: input.gestationalWeeks ?? null,
    photoUri: input.photoUri ?? null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  await db.runAsync(
    `INSERT INTO child (id, name, sex, birth_date, gestational_weeks, photo_uri, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    [
      child.id,
      child.name,
      child.sex,
      child.birthDate,
      child.gestationalWeeks,
      child.photoUri,
      child.createdAt,
      child.updatedAt,
    ],
  );

  return child;
}

export async function listChildren(): Promise<Child[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ChildRow>(
    'SELECT * FROM child WHERE deleted_at IS NULL ORDER BY created_at ASC',
  );
  return rows.map(toChild);
}

export async function updateChild(
  id: string,
  patch: Partial<Pick<Child, 'name' | 'sex' | 'birthDate' | 'gestationalWeeks' | 'photoUri'>>,
): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (patch.name !== undefined) {
    fields.push('name = ?');
    values.push(patch.name.trim());
  }
  if (patch.sex !== undefined) {
    fields.push('sex = ?');
    values.push(patch.sex);
  }
  if (patch.birthDate !== undefined) {
    fields.push('birth_date = ?');
    values.push(patch.birthDate);
  }
  if (patch.gestationalWeeks !== undefined) {
    fields.push('gestational_weeks = ?');
    values.push(patch.gestationalWeeks);
  }
  if (patch.photoUri !== undefined) {
    fields.push('photo_uri = ?');
    values.push(patch.photoUri);
  }

  if (fields.length === 0) return;

  fields.push('updated_at = ?');
  values.push(Date.now());
  values.push(id);

  await db.runAsync(`UPDATE child SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteChild(id: string): Promise<void> {
  const db = await getDatabase();
  const now = Date.now();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE child SET deleted_at = ? WHERE id = ?', [now, id]);
    await db.runAsync('UPDATE log_entry SET deleted_at = ? WHERE child_id = ?', [now, id]);
    await db.runAsync('UPDATE reminder SET deleted_at = ? WHERE child_id = ?', [now, id]);
    await db.runAsync('UPDATE routine_block SET deleted_at = ? WHERE child_id = ?', [now, id]);
    await db.runAsync('UPDATE milestone SET deleted_at = ? WHERE child_id = ?', [now, id]);
    await db.runAsync('UPDATE memory SET deleted_at = ? WHERE child_id = ?', [now, id]);
  });
}

// ---------------------------------------------------------------------------
// Записи (кормления, сон, подгузники, рост…)
// ---------------------------------------------------------------------------

export interface CreateEntryInput {
  childId: string;
  kind: EntryKind;
  startedAt: number;
  endedAt?: number | null;
  payload?: EntryPayload;
  note?: string | null;
}

export async function createEntry(input: CreateEntryInput): Promise<LogEntry> {
  const db = await getDatabase();
  const now = Date.now();
  const entry: LogEntry = {
    id: createId(),
    childId: input.childId,
    kind: input.kind,
    startedAt: input.startedAt,
    endedAt: input.endedAt ?? null,
    payload: input.payload ?? {},
    note: input.note ?? null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  await db.runAsync(
    `INSERT INTO log_entry (id, child_id, kind, started_at, ended_at, payload, note, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    [
      entry.id,
      entry.childId,
      entry.kind,
      entry.startedAt,
      entry.endedAt,
      JSON.stringify(entry.payload),
      entry.note,
      entry.createdAt,
      entry.updatedAt,
    ],
  );

  return entry;
}

export async function updateEntry(
  id: string,
  patch: { startedAt?: number; endedAt?: number | null; payload?: EntryPayload; note?: string | null },
): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (patch.startedAt !== undefined) {
    fields.push('started_at = ?');
    values.push(patch.startedAt);
  }
  if (patch.endedAt !== undefined) {
    fields.push('ended_at = ?');
    values.push(patch.endedAt);
  }
  if (patch.payload !== undefined) {
    fields.push('payload = ?');
    values.push(JSON.stringify(patch.payload));
  }
  if (patch.note !== undefined) {
    fields.push('note = ?');
    values.push(patch.note);
  }

  if (fields.length === 0) return;

  fields.push('updated_at = ?');
  values.push(Date.now());
  values.push(id);

  await db.runAsync(`UPDATE log_entry SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE log_entry SET deleted_at = ?, updated_at = ? WHERE id = ?', [
    Date.now(),
    Date.now(),
    id,
  ]);
}

export async function listEntries(params: {
  childId: string;
  since?: number;
  until?: number;
  kind?: EntryKind;
}): Promise<LogEntry[]> {
  const db = await getDatabase();
  const clauses = ['child_id = ?', 'deleted_at IS NULL'];
  const values: (string | number)[] = [params.childId];

  if (params.since !== undefined) {
    clauses.push('started_at >= ?');
    values.push(params.since);
  }
  if (params.until !== undefined) {
    clauses.push('started_at <= ?');
    values.push(params.until);
  }
  if (params.kind) {
    clauses.push('kind = ?');
    values.push(params.kind);
  }

  const rows = await db.getAllAsync<EntryRow>(
    `SELECT * FROM log_entry WHERE ${clauses.join(' AND ')} ORDER BY started_at DESC`,
    values,
  );
  return rows.map(toEntry);
}

/** Активный таймер для типа записи, если он есть. */
export async function findOpenEntry(childId: string, kind?: EntryKind): Promise<LogEntry | null> {
  const db = await getDatabase();
  const clauses = ['child_id = ?', 'ended_at IS NULL', 'deleted_at IS NULL'];
  const values: (string | number)[] = [childId];
  if (kind) {
    clauses.push('kind = ?');
    values.push(kind);
  }

  const row = await db.getFirstAsync<EntryRow>(
    `SELECT * FROM log_entry WHERE ${clauses.join(' AND ')} ORDER BY started_at DESC LIMIT 1`,
    values,
  );
  return row ? toEntry(row) : null;
}

export async function listOpenEntries(childId: string): Promise<LogEntry[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<EntryRow>(
    `SELECT * FROM log_entry
      WHERE child_id = ? AND ended_at IS NULL AND deleted_at IS NULL
      ORDER BY started_at DESC`,
    [childId],
  );
  return rows.map(toEntry);
}

// ---------------------------------------------------------------------------
// Напоминания
// ---------------------------------------------------------------------------

export async function listReminders(childId: string): Promise<Reminder[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ReminderRow>(
    'SELECT * FROM reminder WHERE child_id = ? AND deleted_at IS NULL ORDER BY hour, minute',
    [childId],
  );
  return rows.map(toReminder);
}

export interface CreateReminderInput {
  childId: string;
  title: string;
  kind: Reminder['kind'];
  hour: number;
  minute: number;
  weekdaysMask?: number;
}

export async function createReminder(input: CreateReminderInput): Promise<Reminder> {
  const db = await getDatabase();
  const now = Date.now();
  const reminder: Reminder = {
    id: createId(),
    childId: input.childId,
    title: input.title.trim(),
    kind: input.kind,
    hour: input.hour,
    minute: input.minute,
    weekdaysMask: input.weekdaysMask ?? 127,
    enabled: true,
    notificationId: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  await db.runAsync(
    `INSERT INTO reminder (id, child_id, title, kind, hour, minute, weekdays_mask, enabled, notification_id, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, NULL, ?, ?, NULL)`,
    [
      reminder.id,
      reminder.childId,
      reminder.title,
      reminder.kind,
      reminder.hour,
      reminder.minute,
      reminder.weekdaysMask,
      reminder.createdAt,
      reminder.updatedAt,
    ],
  );

  return reminder;
}

export async function setReminderNotificationId(id: string, notificationId: string | null) {
  const db = await getDatabase();
  await db.runAsync('UPDATE reminder SET notification_id = ?, updated_at = ? WHERE id = ?', [
    notificationId,
    Date.now(),
    id,
  ]);
}

export async function getReminder(id: string): Promise<Reminder | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ReminderRow>(
    'SELECT * FROM reminder WHERE id = ? AND deleted_at IS NULL',
    [id],
  );
  return row ? toReminder(row) : null;
}

export interface UpdateReminderInput {
  title?: string;
  kind?: Reminder['kind'];
  hour?: number;
  minute?: number;
  weekdaysMask?: number;
}

export async function updateReminder(id: string, input: UpdateReminderInput): Promise<void> {
  const existing = await getReminder(id);
  if (!existing) return;

  const db = await getDatabase();
  await db.runAsync(
    'UPDATE reminder SET title = ?, kind = ?, hour = ?, minute = ?, weekdays_mask = ?, updated_at = ? WHERE id = ?',
    [
      (input.title ?? existing.title).trim(),
      input.kind ?? existing.kind,
      input.hour ?? existing.hour,
      input.minute ?? existing.minute,
      input.weekdaysMask ?? existing.weekdaysMask,
      Date.now(),
      id,
    ],
  );
}

export async function toggleReminder(id: string, enabled: boolean): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE reminder SET enabled = ?, updated_at = ? WHERE id = ?', [
    enabled ? 1 : 0,
    Date.now(),
    id,
  ]);
}

export async function deleteReminder(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE reminder SET deleted_at = ?, updated_at = ? WHERE id = ?', [
    Date.now(),
    Date.now(),
    id,
  ]);
}

// ---------------------------------------------------------------------------
// Режим дня
// ---------------------------------------------------------------------------

export async function listRoutine(childId: string): Promise<RoutineBlock[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<RoutineRow>(
    `SELECT * FROM routine_block
      WHERE child_id = ? AND deleted_at IS NULL
      ORDER BY sort_order ASC, start_min ASC`,
    [childId],
  );
  return rows.map(toRoutineBlock);
}

export interface CreateRoutineInput {
  childId: string;
  label: string;
  startMin: number;
  endMin: number;
  /** Битовая маска дней недели, по умолчанию каждый день. */
  weekdaysMask?: number;
  color?: string | null;
}

export async function createRoutineBlock(input: CreateRoutineInput): Promise<RoutineBlock> {
  const db = await getDatabase();
  const now = Date.now();
  const maxRow = await db.getFirstAsync<{ max_order: number | null }>(
    'SELECT MAX(sort_order) AS max_order FROM routine_block WHERE child_id = ? AND deleted_at IS NULL',
    [input.childId],
  );

  const block: RoutineBlock = {
    id: createId(),
    childId: input.childId,
    label: input.label.trim(),
    startMin: input.startMin,
    endMin: input.endMin,
    weekdaysMask: input.weekdaysMask ?? 127,
    color: input.color ?? null,
    sortOrder: (maxRow?.max_order ?? -1) + 1,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  await db.runAsync(
    `INSERT INTO routine_block (id, child_id, label, start_min, end_min, weekdays_mask, color, sort_order, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    [
      block.id,
      block.childId,
      block.label,
      block.startMin,
      block.endMin,
      block.weekdaysMask,
      block.color,
      block.sortOrder,
      block.createdAt,
      block.updatedAt,
    ],
  );

  return block;
}

export async function updateRoutineBlock(
  id: string,
  patch: Partial<Pick<RoutineBlock, 'label' | 'startMin' | 'endMin' | 'color'>>,
): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (patch.label !== undefined) {
    fields.push('label = ?');
    values.push(patch.label.trim());
  }
  if (patch.startMin !== undefined) {
    fields.push('start_min = ?');
    values.push(patch.startMin);
  }
  if (patch.endMin !== undefined) {
    fields.push('end_min = ?');
    values.push(patch.endMin);
  }
  if (patch.color !== undefined) {
    fields.push('color = ?');
    values.push(patch.color);
  }

  if (!fields.length) return;
  fields.push('updated_at = ?');
  values.push(Date.now());
  values.push(id);

  await db.runAsync(`UPDATE routine_block SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteRoutineBlock(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE routine_block SET deleted_at = ?, updated_at = ? WHERE id = ?', [
    Date.now(),
    Date.now(),
    id,
  ]);
}

// ---------------------------------------------------------------------------
// Чек-листы
// ---------------------------------------------------------------------------

export async function listChecklists(childId: string): Promise<Checklist[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ChecklistRow>(
    `SELECT * FROM checklist
      WHERE (child_id IS NULL OR child_id = ?) AND deleted_at IS NULL
      ORDER BY sort_order ASC, created_at ASC`,
    [childId],
  );
  return rows.map(toChecklist);
}

export interface CreateChecklistInput {
  childId?: string | null;
  title: string;
  icon?: string | null;
  items: ChecklistItem[];
  builtinKey?: string | null;
}

export async function createChecklist(input: CreateChecklistInput): Promise<Checklist> {
  const db = await getDatabase();
  const now = Date.now();
  const maxRow = await db.getFirstAsync<{ max_order: number | null }>(
    'SELECT MAX(sort_order) AS max_order FROM checklist WHERE deleted_at IS NULL',
  );

  const checklist: Checklist = {
    id: createId(),
    childId: input.childId ?? null,
    title: input.title.trim(),
    icon: input.icon ?? null,
    items: input.items,
    checked: [],
    builtinKey: input.builtinKey ?? null,
    sortOrder: (maxRow?.max_order ?? -1) + 1,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  await db.runAsync(
    `INSERT INTO checklist (id, child_id, title, icon, items, checked, builtin_key, sort_order, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, '[]', ?, ?, ?, ?, NULL)`,
    [
      checklist.id,
      checklist.childId,
      checklist.title,
      checklist.icon,
      JSON.stringify(checklist.items),
      checklist.builtinKey,
      checklist.sortOrder,
      checklist.createdAt,
      checklist.updatedAt,
    ],
  );

  return checklist;
}

export async function setChecklistChecked(id: string, checked: string[]): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE checklist SET checked = ?, updated_at = ? WHERE id = ?', [
    JSON.stringify(checked),
    Date.now(),
    id,
  ]);
}

export async function deleteChecklist(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE checklist SET deleted_at = ?, updated_at = ? WHERE id = ?', [
    Date.now(),
    Date.now(),
    id,
  ]);
}

// ---------------------------------------------------------------------------
// Вехи развития
// ---------------------------------------------------------------------------

export async function listMilestones(childId: string): Promise<Milestone[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<MilestoneRow>(
    'SELECT * FROM milestone WHERE child_id = ? AND deleted_at IS NULL',
    [childId],
  );
  return rows.map(toMilestone);
}

export async function setMilestoneAchieved(
  childId: string,
  defId: string,
  achieved: boolean,
  achievedOn?: string,
  note?: string | null,
): Promise<void> {
  const db = await getDatabase();
  const now = Date.now();

  if (!achieved) {
    await db.runAsync(
      'UPDATE milestone SET deleted_at = ?, updated_at = ? WHERE child_id = ? AND def_id = ?',
      [now, now, childId, defId],
    );
    return;
  }

  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM milestone WHERE child_id = ? AND def_id = ?',
    [childId, defId],
  );
  const date = achievedOn ?? new Date().toISOString().slice(0, 10);

  if (existing) {
    await db.runAsync(
      'UPDATE milestone SET achieved_on = ?, note = ?, updated_at = ?, deleted_at = NULL WHERE id = ?',
      [date, note ?? null, now, existing.id],
    );
    return;
  }

  await db.runAsync(
    `INSERT INTO milestone (id, child_id, def_id, achieved_on, note, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`,
    [createId(), childId, defId, date, note ?? null, now, now],
  );
}

// ---------------------------------------------------------------------------
// Дневник воспоминаний
// ---------------------------------------------------------------------------

export async function listMemories(childId: string): Promise<Memory[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<MemoryRow>(
    'SELECT * FROM memory WHERE child_id = ? AND deleted_at IS NULL ORDER BY occurred_on DESC, created_at DESC',
    [childId],
  );
  return rows.map(toMemory);
}

export interface CreateMemoryInput {
  childId: string;
  title?: string | null;
  text?: string | null;
  photoUris?: string[];
  occurredOn: string;
}

export async function createMemory(input: CreateMemoryInput): Promise<Memory> {
  const db = await getDatabase();
  const now = Date.now();
  const memory: Memory = {
    id: createId(),
    childId: input.childId,
    title: input.title ?? null,
    text: input.text ?? null,
    photoUris: input.photoUris ?? [],
    occurredOn: input.occurredOn,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  await db.runAsync(
    `INSERT INTO memory (id, child_id, title, text, photo_uris, occurred_on, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    [
      memory.id,
      memory.childId,
      memory.title,
      memory.text,
      JSON.stringify(memory.photoUris),
      memory.occurredOn,
      memory.createdAt,
      memory.updatedAt,
    ],
  );

  return memory;
}

export async function deleteMemory(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE memory SET deleted_at = ?, updated_at = ? WHERE id = ?', [
    Date.now(),
    Date.now(),
    id,
  ]);
}

// ---------------------------------------------------------------------------
// Настройки приложения
// ---------------------------------------------------------------------------

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_setting WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string | null): Promise<void> {
  const db = await getDatabase();
  if (value === null) {
    await db.runAsync('DELETE FROM app_setting WHERE key = ?', [key]);
    return;
  }
  await db.runAsync(
    `INSERT INTO app_setting (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [key, value, Date.now()],
  );
}

export const ACTIVE_CHILD_KEY = 'active_child_id';

// ---------------------------------------------------------------------------
// Здоровье: медкарта и прививки
// ---------------------------------------------------------------------------

export interface HealthProfileInput {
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
}

interface HealthRow {
  child_id: string;
  blood_type: string | null;
  allergies: string;
  diagnoses: string;
  medications: string;
  doctor_name: string | null;
  doctor_phone: string | null;
  clinic: string | null;
  insurance: string | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
  created_at: number;
  updated_at: number;
}

const EMPTY_HEALTH: HealthProfileInput = {
  bloodType: null,
  allergies: [],
  diagnoses: [],
  medications: [],
  doctorName: null,
  doctorPhone: null,
  clinic: null,
  insurance: null,
  emergencyContact: null,
  emergencyPhone: null,
};

function mapHealth(row: HealthRow): HealthProfile {
  return {
    childId: row.child_id,
    bloodType: row.blood_type,
    allergies: safeParse<string[]>(row.allergies, []),
    diagnoses: safeParse<string[]>(row.diagnoses, []),
    medications: safeParse<string[]>(row.medications, []),
    doctorName: row.doctor_name,
    doctorPhone: row.doctor_phone,
    clinic: row.clinic,
    insurance: row.insurance,
    emergencyContact: row.emergency_contact,
    emergencyPhone: row.emergency_phone,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getHealthProfile(childId: string): Promise<HealthProfile | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<HealthRow>(
    'SELECT * FROM health_profile WHERE child_id = ?',
    [childId],
  );
  return row ? mapHealth(row) : null;
}

export async function saveHealthProfile(
  childId: string,
  input: Partial<HealthProfileInput>,
): Promise<HealthProfile> {
  const db = await getDatabase();
  const existing = await getHealthProfile(childId);
  const merged: HealthProfileInput = {
    ...EMPTY_HEALTH,
    ...(existing
      ? {
          bloodType: existing.bloodType,
          allergies: existing.allergies,
          diagnoses: existing.diagnoses,
          medications: existing.medications,
          doctorName: existing.doctorName,
          doctorPhone: existing.doctorPhone,
          clinic: existing.clinic,
          insurance: existing.insurance,
          emergencyContact: existing.emergencyContact,
          emergencyPhone: existing.emergencyPhone,
        }
      : {}),
    ...input,
  };
  const now = Date.now();

  await db.runAsync(
    `INSERT INTO health_profile
       (child_id, blood_type, allergies, diagnoses, medications, doctor_name, doctor_phone, clinic, insurance, emergency_contact, emergency_phone, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(child_id) DO UPDATE SET
       blood_type = excluded.blood_type,
       allergies = excluded.allergies,
       diagnoses = excluded.diagnoses,
       medications = excluded.medications,
       doctor_name = excluded.doctor_name,
       doctor_phone = excluded.doctor_phone,
       clinic = excluded.clinic,
       insurance = excluded.insurance,
       emergency_contact = excluded.emergency_contact,
       emergency_phone = excluded.emergency_phone,
       updated_at = excluded.updated_at`,
    [
      childId,
      merged.bloodType,
      JSON.stringify(merged.allergies),
      JSON.stringify(merged.diagnoses),
      JSON.stringify(merged.medications),
      merged.doctorName,
      merged.doctorPhone,
      merged.clinic,
      merged.insurance,
      merged.emergencyContact,
      merged.emergencyPhone,
      now,
      now,
    ],
  );

  const saved = await getHealthProfile(childId);
  if (!saved) throw new Error('Не удалось сохранить медкарту');
  return saved;
}

interface VaccinationRow {
  id: string;
  child_id: string;
  def_id: string;
  done_on: string | null;
  note: string | null;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

export async function listVaccinations(childId: string): Promise<Vaccination[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<VaccinationRow>(
    'SELECT * FROM vaccination WHERE child_id = ? AND deleted_at IS NULL ORDER BY done_on ASC',
    [childId],
  );
  return rows.map((row) => ({
    id: row.id,
    childId: row.child_id,
    defId: row.def_id,
    doneOn: row.done_on,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  }));
}

/** Отмечает прививку сделанной (doneOn = YYYY-MM-DD) или снимает отметку. */
export async function setVaccinationDone(
  childId: string,
  defId: string,
  doneOn: string | null,
  note: string | null = null,
): Promise<void> {
  const db = await getDatabase();
  const now = Date.now();

  if (doneOn === null) {
    await db.runAsync(
      'UPDATE vaccination SET deleted_at = ?, updated_at = ? WHERE child_id = ? AND def_id = ? AND deleted_at IS NULL',
      [now, now, childId, defId],
    );
    return;
  }

  await db.runAsync(
    `INSERT INTO vaccination (id, child_id, def_id, done_on, note, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NULL)
     ON CONFLICT(child_id, def_id) DO UPDATE SET
       done_on = excluded.done_on,
       note = excluded.note,
       deleted_at = NULL,
       updated_at = excluded.updated_at`,
    [createId(), childId, defId, doneOn, note, now, now],
  );
}
