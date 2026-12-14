import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, EmptyState, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { CHECKLIST_TEMPLATES, templateItems } from '@/content/checklist-templates';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';
import { useAppStore } from '@/store/app-store';

export default function ChecklistsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const checklists = useAppStore((state) => state.checklists);
  const addChecklist = useAppStore((state) => state.addChecklist);
  const [adding, setAdding] = useState(false);

  const addTemplate = async (key: string) => {
    const template = CHECKLIST_TEMPLATES.find((item) => item.key === key);
    if (!template) return;
    setAdding(true);
    await addChecklist({
      title: template.title,
      icon: template.icon,
      items: templateItems(template),
      builtinKey: template.key,
    });
    setAdding(false);
  };

  return (
    <Screen
      title="Чек-листы"
      withTabBar={false}
      headerRight={<Button label="Готово" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      {checklists.length === 0 ? (
        <EmptyState
          icon="✅"
          title="Списков пока нет"
          body="Добавьте готовый шаблон — аптечку, сборы в сад или поездку — и отмечайте пункты."
        />
      ) : (
        <Card style={styles.card}>
          {checklists.map((list) => {
            const total = list.items.length;
            const done = list.checked.length;
            return (
              <Pressable
                key={list.id}
                accessibilityRole="button"
                onPress={() => router.push(route(`/checklist/${list.id}`))}
                style={({ pressed }) => [
                  styles.row,
                  {
                    borderBottomColor: theme.border,
                    backgroundColor: pressed ? theme.backgroundElement : 'transparent',
                  },
                ]}
              >
                <Text style={styles.icon}>{list.icon ?? '📋'}</Text>
                <View style={styles.rowText}>
                  <Text variant="bodyBold">{list.title}</Text>
                  <Text variant="small" color="textSecondary">
                    {done} из {total} отмечено
                  </Text>
                </View>
                <Text variant="small" color="textMuted">
                  ›
                </Text>
              </Pressable>
            );
          })}
        </Card>
      )}

      <SectionTitle>Шаблоны</SectionTitle>
      <View style={styles.templates}>
        {CHECKLIST_TEMPLATES.map((template) => (
          <Pressable
            key={template.key}
            accessibilityRole="button"
            disabled={adding}
            onPress={() => addTemplate(template.key)}
            style={({ pressed }) => [
              styles.template,
              {
                backgroundColor: pressed ? theme.backgroundSelected : theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={styles.templateIcon}>{template.icon}</Text>
            <Text variant="small" center>
              {template.title}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text variant="caption" color="textMuted">
        Нажмите шаблон, чтобы добавить список. Пункты можно отмечать по мере сборов.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: Spacing.one },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 56,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  icon: { fontSize: 22 },
  rowText: { flex: 1, gap: 1 },
  templates: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  template: {
    width: '47%',
    minHeight: 96,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.two,
  },
  templateIcon: { fontSize: 26 },
});
