/**
 * Экспорт всех данных в JSON.
 *
 * Формат намеренно «сырой» (таблицы как есть): файл должен быть пригоден и для
 * резервной копии, и для переезда на другой сервис. Никаких проприетарных схем.
 */
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import {
  getHealthProfile,
  listChecklists,
  listChildren,
  listEntries,
  listMemories,
  listMilestones,
  listReminders,
  listRoutine,
  listVaccinations,
} from '@/db/repository';

export interface ExportPayload {
  app: 'lulumi';
  version: 1;
  exportedAt: string;
  children: unknown[];
  entries: unknown[];
  reminders: unknown[];
  routine: unknown[];
  checklists: unknown[];
  milestones: unknown[];
  memories: unknown[];
  health: unknown[];
  vaccinations: unknown[];
}

export async function buildExport(): Promise<ExportPayload> {
  const children = await listChildren();

  const [entries, reminders, routine, checklists, milestones, memories, health, vaccinations] =
    await Promise.all([
      Promise.all(children.map((child) => listEntries({ childId: child.id }))),
      Promise.all(children.map((child) => listReminders(child.id))),
      Promise.all(children.map((child) => listRoutine(child.id))),
      Promise.all(children.map((child) => listChecklists(child.id))),
      Promise.all(children.map((child) => listMilestones(child.id))),
      Promise.all(children.map((child) => listMemories(child.id))),
      Promise.all(children.map((child) => getHealthProfile(child.id))),
      Promise.all(children.map((child) => listVaccinations(child.id))),
    ]);

  return {
    app: 'lulumi',
    version: 1,
    exportedAt: new Date().toISOString(),
    children,
    entries: entries.flat(),
    reminders: reminders.flat(),
    routine: routine.flat(),
    checklists: checklists.flat(),
    milestones: milestones.flat(),
    memories: memories.flat(),
    health: health.filter(Boolean),
    vaccinations: vaccinations.flat(),
  };
}

/** Сохраняет файл в кэш и открывает системный «Поделиться». */
export async function exportData(): Promise<string> {
  const payload = await buildExport();
  const name = `lulumi-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File(Paths.cache, name);

  if (file.exists) file.delete();
  file.create();
  file.write(JSON.stringify(payload, null, 2));

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Экспорт данных Lulumi',
      UTI: 'public.json',
    });
  }

  return file.uri;
}
