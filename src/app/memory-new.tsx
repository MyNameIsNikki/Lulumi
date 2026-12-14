import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DateInput } from '@/components/date-input';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/fields';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { toDateOnly } from '@/domain/datetime';
import { useTheme } from '@/hooks/use-theme';
import { deletePhoto, pickAndSavePhoto } from '@/lib/photos';
import { useAppStore } from '@/store/app-store';

export default function MemoryNewScreen() {
  const router = useRouter();
  const theme = useTheme();
  const addMemory = useAppStore((state) => state.addMemory);

  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [date, setDate] = useState<string | null>(toDateOnly());
  const [saving, setSaving] = useState(false);

  const addPhoto = async () => {
    const uri = await pickAndSavePhoto();
    if (uri) setPhotos((current) => [...current, uri]);
  };

  const removePhoto = async (uri: string) => {
    setPhotos((current) => current.filter((item) => item !== uri));
    await deletePhoto(uri);
  };

  const save = async () => {
    if (!title.trim() && !text.trim() && photos.length === 0) return;
    setSaving(true);
    await addMemory({
      title: title.trim() || null,
      text: text.trim() || null,
      photoUris: photos,
      occurredOn: date ?? toDateOnly(),
    });
    setSaving(false);
    router.back();
  };

  return (
    <Screen
      title="Воспоминание"
      withTabBar={false}
      headerRight={<Button label="Отмена" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card>
        <TextField
          label="Заголовок"
          value={title}
          onChangeText={setTitle}
          placeholder="Первая улыбка"
        />
        <TextField
          label="Что запомнилось"
          value={text}
          onChangeText={setText}
          placeholder="Сегодня впервые засмеялся, когда папа чихнул"
          multiline
        />
      </Card>

      <Card>
        <Text variant="small" color="textSecondary">
          Фотографии
        </Text>
        <View style={styles.photos}>
          {photos.map((uri) => (
            <Pressable key={uri} onPress={() => removePhoto(uri)} accessibilityLabel="Удалить фото">
              <Image source={{ uri }} style={styles.photo} contentFit="cover" />
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Добавить фото"
            onPress={addPhoto}
            style={[styles.addPhoto, { borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
          >
            <Text variant="title" color="textMuted">
              ＋
            </Text>
          </Pressable>
        </View>
        <Text variant="caption" color="textMuted">
          Фото копируются в папку приложения — останутся, даже если удалить оригинал из галереи.
        </Text>
      </Card>

      <Card>
        <Text variant="small" color="textSecondary">
          Дата
        </Text>
        <DateInput value={date} onChange={setDate} />
      </Card>

      <Button label="Сохранить воспоминание" onPress={save} loading={saving} fullWidth />
    </Screen>
  );
}

const styles = StyleSheet.create({
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  photo: { width: 88, height: 88, borderRadius: Radius.md },
  addPhoto: {
    width: 88,
    height: 88,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
