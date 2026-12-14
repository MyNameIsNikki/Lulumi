/**
 * Глобальное состояние приложения.
 *
 * Один активный ребёнок, данные подгружаются при переключении. Все мутации идут
 * через репозиторий (SQLite — источник истины), после них обновляется кэш в сторе.
 */
import { create } from 'zustand';

import {
  ACTIVE_CHILD_KEY,
  createChild,
  createChecklist,
  createEntry,
  createMemory,
  createReminder,
  createRoutineBlock,
  deleteChecklist,
  deleteEntry,
  deleteMemory,
  deleteReminder,
  deleteRoutineBlock,
  findOpenEntry,
  getHealthProfile,
  getReminder,
  getSetting,
  listChecklists,
  listChildren,
  listEntries,
  listMemories,
  listMilestones,
  listReminders,
  listRoutine,
  listVaccinations,
  saveHealthProfile,
  setChecklistChecked,
  setMilestoneAchieved,
  setReminderNotificationId,
  setSetting,
  setVaccinationDone,
  toggleReminder,
  updateEntry,
  updateReminder,
} from '@/db/repository';
import type {
  Checklist,
  Child,
  EntryKind,
  EntryPayload,
  HealthProfile,
  LogEntry,
  Memory,
  Milestone,
  Reminder,
  RoutineBlock,
  Vaccination,
} from '@/db/types';
import { cancelReminder, scheduleReminder } from '@/lib/notifications';

const ENTRIES_WINDOW_MS = 60 * 24 * 60 * 60 * 1000;

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface AppState {
  status: LoadStatus;
  error: string | null;
  children: Child[];
  activeChildId: string | null;
  entries: LogEntry[];
  reminders: Reminder[];
  routine: RoutineBlock[];
  checklists: Checklist[];
  milestones: Milestone[];
  memories: Memory[];
  health: HealthProfile | null;
  vaccinations: Vaccination[];

  init: () => Promise<void>;
  refresh: () => Promise<void>;
  selectChild: (childId: string) => Promise<void>;

  addChild: (input: Parameters<typeof createChild>[0]) => Promise<Child>;
  addEntry: (input: {
    kind: EntryKind;
    startedAt?: number;
    endedAt?: number | null;
    payload?: EntryPayload;
    note?: string | null;
  }) => Promise<LogEntry | null>;
  editEntry: (
    id: string,
    patch: { startedAt?: number; endedAt?: number | null; payload?: EntryPayload; note?: string | null },
  ) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  startTimer: (kind: EntryKind) => Promise<LogEntry | null>;
  stopTimer: (id: string, endedAt?: number) => Promise<void>;

  addReminder: (input: Omit<Parameters<typeof createReminder>[0], 'childId'>) => Promise<void>;
  setReminderEnabled: (id: string, enabled: boolean) => Promise<void>;
  removeReminder: (id: string) => Promise<void>;
  editReminder: (
    id: string,
    patch: { title?: string; kind?: Reminder['kind']; hour?: number; minute?: number; weekdaysMask?: number },
  ) => Promise<void>;

  addRoutineBlock: (input: Omit<Parameters<typeof createRoutineBlock>[0], 'childId'>) => Promise<void>;
  removeRoutineBlock: (id: string) => Promise<void>;

  addChecklist: (input: Omit<Parameters<typeof createChecklist>[0], 'childId'>) => Promise<void>;
  toggleChecklistItem: (checklistId: string, itemId: string) => Promise<void>;
  removeChecklist: (id: string) => Promise<void>;

  toggleMilestone: (defId: string, achieved: boolean, achievedOn?: string) => Promise<void>;

  addMemory: (input: Omit<Parameters<typeof createMemory>[0], 'childId'>) => Promise<void>;
  removeMemory: (id: string) => Promise<void>;

  saveHealth: (input: Parameters<typeof saveHealthProfile>[1]) => Promise<void>;
  toggleVaccination: (defId: string, doneOn: string | null) => Promise<void>;
}

export const useAppStore = create<AppState>()((set, get) => ({
  status: 'idle',
  error: null,
  children: [],
  activeChildId: null,
  entries: [],
  reminders: [],
  routine: [],
  checklists: [],
  milestones: [],
  memories: [],
  health: null,
  vaccinations: [],

  init: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: null });
    try {
      const children = await listChildren();
      const savedId = await getSetting(ACTIVE_CHILD_KEY);
      const activeChildId =
        children.find((child) => child.id === savedId)?.id ?? children[0]?.id ?? null;

      set({ children, activeChildId, status: 'ready' });
      if (activeChildId) {
        await get().selectChild(activeChildId);
      }
    } catch (error) {
      set({ status: 'error', error: toMessage(error) });
    }
  },

  refresh: async () => {
    const childId = get().activeChildId;
    try {
      const children = await listChildren();
      if (!childId || !children.some((child) => child.id === childId)) {
        set({ children });
        await get().init();
        return;
      }
      const data = await loadChildData(childId);
      set({ children, ...data });
    } catch (error) {
      set({ error: toMessage(error) });
    }
  },

  selectChild: async (childId) => {
    const previous = get().activeChildId;
    set({ activeChildId: childId });
    try {
      await setSetting(ACTIVE_CHILD_KEY, childId);
      const data = await loadChildData(childId);
      set(data);
    } catch (error) {
      set({ activeChildId: previous, error: toMessage(error) });
    }
  },

  addChild: async (input) => {
    const child = await createChild(input);
    set({ children: await listChildren() });
    await get().selectChild(child.id);
    return child;
  },

  addEntry: async (input) => {
    const childId = get().activeChildId;
    if (!childId) return null;
    const entry = await createEntry({
      childId,
      kind: input.kind,
      startedAt: input.startedAt ?? Date.now(),
      endedAt: input.endedAt ?? null,
      payload: input.payload ?? {},
      note: input.note ?? null,
    });
    await get().refresh();
    return entry;
  },

  editEntry: async (id, patch) => {
    await updateEntry(id, patch);
    await get().refresh();
  },

  removeEntry: async (id) => {
    await deleteEntry(id);
    await get().refresh();
  },

  startTimer: async (kind) => {
    const childId = get().activeChildId;
    if (!childId) return null;

    const existing = await findOpenEntry(childId, kind);
    if (existing) return existing;

    return get().addEntry({ kind, startedAt: Date.now(), endedAt: null });
  },

  stopTimer: async (id, endedAt = Date.now()) => {
    await updateEntry(id, { endedAt });
    await get().refresh();
  },

  addReminder: async (input) => {
    const childId = get().activeChildId;
    if (!childId) return;
    const reminder = await createReminder({ ...input, childId });
    const notificationId = await scheduleReminder(reminder);
    if (notificationId) await setReminderNotificationId(reminder.id, notificationId);
    await get().refresh();
  },

  setReminderEnabled: async (id, enabled) => {
    const reminder = get().reminders.find((item) => item.id === id);
    await toggleReminder(id, enabled);

    if (reminder) {
      if (enabled) {
        const notificationId = await scheduleReminder({ ...reminder, enabled });
        await setReminderNotificationId(id, notificationId);
      } else {
        await cancelReminder(reminder);
        await setReminderNotificationId(id, null);
      }
    }

    await get().refresh();
  },

  removeReminder: async (id) => {
    const reminder = get().reminders.find((item) => item.id === id);
    if (reminder) await cancelReminder(reminder);
    await deleteReminder(id);
    await get().refresh();
  },

  editReminder: async (id, patch) => {
    const reminder = get().reminders.find((item) => item.id === id);
    if (reminder) await cancelReminder(reminder);
    await updateReminder(id, patch);

    const updated = await getReminder(id);
    if (updated?.enabled) {
      const notificationId = await scheduleReminder(updated);
      await setReminderNotificationId(id, notificationId);
    }

    await get().refresh();
  },

  addRoutineBlock: async (input) => {
    const childId = get().activeChildId;
    if (!childId) return;
    await createRoutineBlock({ ...input, childId });
    await get().refresh();
  },

  removeRoutineBlock: async (id) => {
    await deleteRoutineBlock(id);
    await get().refresh();
  },

  addChecklist: async (input) => {
    const childId = get().activeChildId;
    if (!childId) return;
    await createChecklist({ ...input, childId });
    await get().refresh();
  },

  toggleChecklistItem: async (checklistId, itemId) => {
    const checklist = get().checklists.find((item) => item.id === checklistId);
    if (!checklist) return;

    const checked = checklist.checked.includes(itemId)
      ? checklist.checked.filter((id) => id !== itemId)
      : [...checklist.checked, itemId];

    set({
      checklists: get().checklists.map((item) =>
        item.id === checklistId ? { ...item, checked } : item,
      ),
    });
    await setChecklistChecked(checklistId, checked);
  },

  removeChecklist: async (id) => {
    await deleteChecklist(id);
    await get().refresh();
  },

  toggleMilestone: async (defId, achieved, achievedOn) => {
    const childId = get().activeChildId;
    if (!childId) return;
    await setMilestoneAchieved(childId, defId, achieved, achievedOn);
    set({ milestones: await listMilestones(childId) });
  },

  addMemory: async (input) => {
    const childId = get().activeChildId;
    if (!childId) return;
    await createMemory({ ...input, childId });
    set({ memories: await listMemories(childId) });
  },

  removeMemory: async (id) => {
    await deleteMemory(id);
    const childId = get().activeChildId;
    if (childId) set({ memories: await listMemories(childId) });
  },

  saveHealth: async (input) => {
    const childId = get().activeChildId;
    if (!childId) return;
    const health = await saveHealthProfile(childId, input);
    set({ health });
  },

  toggleVaccination: async (defId, doneOn) => {
    const childId = get().activeChildId;
    if (!childId) return;
    await setVaccinationDone(childId, defId, doneOn);
    set({ vaccinations: await listVaccinations(childId) });
  },
}));

async function loadChildData(childId: string) {
  const since = Date.now() - ENTRIES_WINDOW_MS;
  const [entries, reminders, routine, checklists, milestones, memories, health, vaccinations] =
    await Promise.all([
      listEntries({ childId, since }),
      listReminders(childId),
      listRoutine(childId),
      listChecklists(childId),
      listMilestones(childId),
      listMemories(childId),
      getHealthProfile(childId),
      listVaccinations(childId),
    ]);

  return { entries, reminders, routine, checklists, milestones, memories, health, vaccinations };
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Не удалось загрузить данные';
}

/** Активный ребёнок (или null, пока идёт онбординг). */
export function useActiveChild(): Child | null {
  return useAppStore((state) => state.children.find((child) => child.id === state.activeChildId) ?? null);
}
