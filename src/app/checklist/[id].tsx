import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, EmptyState, ListRow, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

export default function ChecklistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const checklist = useAppStore((state) => state.checklists.find((item) => item.id === id));
  const toggleChecklistItem = useAppStore((state) => state.toggleChecklistItem);
  const removeChecklist = useAppStore((state) => state.removeChecklist);

  if (!checklist) {
    return (
      <Screen withTabBar={false} title="Чек-лист">
        <EmptyState icon="🧐" title="Список не найден" body="Возможно, он уже удалён." />
      </Screen>
    );
  }

  const done = checklist.checked.length;

  const confirmDelete = () => {
    Alert.alert('Удалить список?', 'Все отметки тоже исчезнут.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          await removeChecklist(checklist.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <Screen
      title={checklist.title}
      subtitle={`Отмечено ${done} из ${checklist.items.length}`}
      withTabBar={false}
      headerRight={<Button label="Готово" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card style={styles.card}>
        {checklist.items.map((item) => {
          const checked = checklist.checked.includes(item.id);
          return (
            <Pressable
              key={item.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              onPress={() => toggleChecklistItem(checklist.id, item.id)}
              style={({ pressed }) => [
                styles.row,
                {
                  borderBottomColor: theme.border,
                  backgroundColor: pressed ? theme.backgroundElement : 'transparent',
                },
              ]}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    borderColor: checked ? theme.primary : theme.border,
                    backgroundColor: checked ? theme.primary : 'transparent',
                  },
                ]}
              >
                {checked ? (
                  <Text color="onPrimary" style={styles.check}>
                    ✓
                  </Text>
                ) : null}
              </View>
              <Text
                variant="body"
                color={checked ? 'textMuted' : 'text'}
                style={checked ? styles.checkedLabel : undefined}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </Card>

      <Card style={styles.card}>
        <ListRow title="Удалить список" destructive onPress={confirmDelete} />
      </Card>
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
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: { fontSize: 16, lineHeight: 20 },
  checkedLabel: { textDecorationLine: 'line-through' },
});
