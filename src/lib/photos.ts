/**
 * Фотографии для дневника воспоминаний.
 *
 * Копируем выбранный файл в document directory приложения: ссылка на кэш или
 * временный URI галереи со временем перестаёт работать, а воспоминания должны
 * открываться и через год.
 */
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { createId } from './id';

const PHOTOS_DIR = new Directory(Paths.document, 'photos');

function ensurePhotosDir(): void {
  if (!PHOTOS_DIR.exists) {
    PHOTOS_DIR.create({ intermediates: true, idempotent: true });
  }
}

function extensionOf(uri: string): string {
  const clean = uri.split('?')[0];
  const match = /\.([a-zA-Z0-9]{2,5})$/.exec(clean);
  return match ? match[1].toLowerCase() : 'jpg';
}

/** Открывает галерею и возвращает URI сохранённой копии (или null). */
export async function pickAndSavePhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    allowsMultipleSelection: false,
  });

  if (result.canceled || result.assets.length === 0) return null;

  const asset = result.assets[0];
  ensurePhotosDir();

  const target = new File(PHOTOS_DIR, `${createId()}.${extensionOf(asset.uri)}`);
  await new File(asset.uri).copy(target);
  return target.uri;
}

/** Удаляет файл фотографии, если он существует. */
export async function deletePhoto(uri: string): Promise<void> {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Файл уже удалён или путь недоступен — не повод падать.
  }
}
