import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { DateInput } from '@/components/date-input';
import { Button } from '@/components/ui/button';
import { Chip, TextField } from '@/components/ui/fields';
import { Card, ListRow, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import type { Sex } from '@/db/types';
import { deleteChild, updateChild } from '@/db/repository';
import { formatAge } from '@/domain/datetime';
import { importBackup, pickBackupFile, wipeAllData } from '@/lib/backup';
import { exportData } from '@/lib/export';
import { route } from '@/lib/navigation';
import { sendTestNotification } from '@/lib/notifications';
import { useActiveChild, useAppStore } from '@/store/app-store';

export default function SettingsScreen() {
  const router = useRouter();
  const child = useActiveChild();
  const children = useAppStore((state) => state.children);
  const selectChild = useAppStore((state) => state.selectChild);
  const refresh = useAppStore((state) => state.refresh);

  const [name, setName] = useState(child?.name ?? '');
  const [sex, setSex] = useState<Sex>(child?.sex ?? 'female');
  const [birthDate, setBirthDate] = useState<string | null>(child?.birthDate ?? null);
  const [weeks, setWeeks] = useState(child?.gestationalWeeks ? String(child.gestationalWeeks) : '');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const save = async () => {
    if (!child || !birthDate || !name.trim()) return;
    setSaving(true);
    const weeksValue = Number(weeks);
    await updateChild(child.id, {
      name: name.trim(),
      sex,
      birthDate,
      gestationalWeeks: weeksValue >= 22 && weeksValue <= 43 ? weeksValue : null,
    });
    await refresh();
    setSaving(false);
    setMessage('Профиль сохранён');
  };

  const testNotifications = async () => {
    const sent = await sendTestNotification();
    setMessage(sent ? 'Уведомление придёт через 2 секунды' : 'Разрешите уведомления в настройках телефона');
  };

  const runExport = async () => {
    setExporting(true);
    try {
      await exportData();
    } catch {
      setMessage('Не удалось подготовить файл экспорта');
    }
    setExporting(false);
  };

  const runImport = async () => {
    setImporting(true);
    try {
      const uri = await pickBackupFile();
      if (!uri) {
        setImporting(false);
        return;
      }
      const summary = await importBackup(uri);
      await refresh();
      setMessage(
        `Импортировано: ${summary.children} профил., ${summary.entries} записей, ${summary.memories} воспоминаний`,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Не удалось прочитать файл');
    }
    setImporting(false);
  };

  const confirmDelete = () => {
    if (!child) return;
    Alert.alert(
      `Удалить профиль «${child.name}»?`,
      'Все записи этого ребёнка будут скрыты. Экспорт лучше сделать заранее.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            await deleteChild(child.id);
            await refresh();
            router.replace(route('/onboarding'));
          },
        },
      ],
    );
  };

  const confirmWipe = () => {
    Alert.alert(
      'Удалить все данные?',
      'Будут стёрты профили детей, все записи, медкарта и дневник. Отменить это нельзя. Сделайте экспорт заранее.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Стереть всё',
          style: 'destructive',
          onPress: async () => {
            await wipeAllData();
            await refresh();
            router.replace(route('/onboarding'));
          },
        },
      ],
    );
  };

  return (
    <Screen
      title="Настройки"
      withTabBar={false}
      headerRight={<Button label="Готово" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      {children.length > 1 ? (
        <>
          <SectionTitle>Дети</SectionTitle>
          <Card style={styles.card}>
            {children.map((item) => (
              <ListRow
                key={item.id}
                title={item.name}
                subtitle={formatAge(item.birthDate)}
                trailing={
                  item.id === child?.id ? (
                    <Text variant="caption" color="primary">
                      активный
                    </Text>
                  ) : null
                }
                onPress={() => selectChild(item.id)}
              />
            ))}
          </Card>
        </>
      ) : null}

      {child ? (
        <>
          <SectionTitle>Профиль ребёнка</SectionTitle>
          <Card>
            <TextField label="Имя" value={name} onChangeText={setName} />
            <Text variant="caption" color="textSecondary">
              Пол
            </Text>
            <View style={styles.chips}>
              <Chip label="Девочка" selected={sex === 'female'} onPress={() => setSex('female')} />
              <Chip label="Мальчик" selected={sex === 'male'} onPress={() => setSex('male')} />
            </View>
            <Text variant="caption" color="textSecondary">
              Дата рождения
            </Text>
            <DateInput value={birthDate} onChange={setBirthDate} />
            <TextField
              label="Недели гестации при рождении"
              value={weeks}
              onChangeText={setWeeks}
              placeholder="40 — оставьте пустым, если доношенный"
              keyboardType="number-pad"
            />
            <Button label="Сохранить профиль" onPress={save} loading={saving} />
          </Card>
        </>
      ) : null}

      <SectionTitle>Уведомления</SectionTitle>
      <Card style={styles.card}>
        <ListRow
          title="Проверить уведомления"
          subtitle="Тестовый пуш через 2 секунды"
          onPress={testNotifications}
        />
      </Card>

      <SectionTitle>Резервная копия</SectionTitle>
      <Card style={styles.card}>
        <ListRow
          title="Экспорт JSON"
          subtitle="Все записи, напоминания и дневник — в один файл"
          onPress={runExport}
          trailing={exporting ? <Text variant="caption" color="textMuted">…</Text> : null}
        />
        <ListRow
          title="Импорт из JSON"
          subtitle="Восстановить данные из файла экспорта"
          onPress={runImport}
          trailing={importing ? <Text variant="caption" color="textMuted">…</Text> : null}
        />
      </Card>

      <Button
        label="Добавить ещё ребёнка"
        variant="secondary"
        onPress={() => router.push(route('/onboarding'))}
      />

      <SectionTitle>Опасная зона</SectionTitle>
      <Card style={styles.card}>
        {child ? <ListRow title="Удалить профиль ребёнка" destructive onPress={confirmDelete} /> : null}
        <ListRow title="Стереть все данные" destructive onPress={confirmWipe} />
      </Card>

      {message ? (
        <Text variant="small" color="textSecondary" center>
          {message}
        </Text>
      ) : null}

      <Text variant="caption" color="textMuted" center>
        Lulumi {Constants.expoConfig?.version ?? '1.0.0'} · данные хранятся на устройстве, приложение не заменяет врача.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: Spacing.one },
  chips: { flexDirection: 'row', gap: Spacing.two },
});
