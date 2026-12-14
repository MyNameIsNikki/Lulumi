import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import {
  VACCINATIONS,
  VACCINATION_DISCLAIMER,
  type VaccinationDef,
} from '@/content/vaccinations';
import { ageParts, formatAge, parseDateOnly, toDateOnly } from '@/domain/datetime';
import { useTheme } from '@/hooks/use-theme';
import { useActiveChild, useAppStore } from '@/store/app-store';

export default function VaccinationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const child = useActiveChild();
  const vaccinations = useAppStore((state) => state.vaccinations);
  const toggleVaccination = useAppStore((state) => state.toggleVaccination);

  const ageMonths = useMemo(() => {
    if (!child) return 0;
    const parts = ageParts(child.birthDate);
    return parts.years * 12 + parts.months + parts.days / 30.44;
  }, [child]);

  const doneByDef = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const item of vaccinations) map.set(item.defId, item.doneOn);
    return map;
  }, [vaccinations]);

  const groups = useMemo(() => {
    const result: { ageLabel: string; items: VaccinationDef[] }[] = [];
    for (const def of VACCINATIONS) {
      const last = result[result.length - 1];
      if (last && last.ageLabel === def.ageLabel) {
        last.items.push(def);
      } else {
        result.push({ ageLabel: def.ageLabel, items: [def] });
      }
    }
    return result;
  }, []);

  const onToggle = (def: VaccinationDef, doneOn: string | null) => {
    if (doneOn) {
      Alert.alert('Снять отметку?', `${def.title} — ${formatDoneDate(doneOn)}`, [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Снять',
          style: 'destructive',
          onPress: () => toggleVaccination(def.id, null),
        },
      ]);
      return;
    }
    toggleVaccination(def.id, toDateOnly());
  };

  if (!child) {
    return (
      <Screen title="Прививки" withTabBar={false}>
        <Text variant="body" color="textSecondary">
          Сначала создайте профиль ребёнка.
        </Text>
      </Screen>
    );
  }

  const doneCount = vaccinations.length;

  return (
    <Screen
      title="Прививки"
      subtitle={`${child.name}, ${formatAge(child.birthDate)} · сделано ${doneCount}`}
      withTabBar={false}
      headerRight={<Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Text variant="small" color="textSecondary">
        Нажмите на прививку, чтобы отметить её сделанной сегодня. Дату можно посмотреть в
        карточке прививки.
      </Text>

      {groups.map((group) => (
        <View key={group.ageLabel} style={styles.group}>
          <Text variant="small" color="textMuted" style={styles.groupTitle}>
            {group.ageLabel.toUpperCase()}
          </Text>
          <Card style={styles.card}>
            {group.items.map((def) => {
              const doneOn = doneByDef.get(def.id) ?? null;
              const done = doneOn !== null;
              const due = !done && def.ageMonths <= ageMonths + 0.5;

              return (
                <Pressable
                  key={def.id}
                  accessibilityRole="button"
                  accessibilityState={{ checked: done }}
                  onPress={() => onToggle(def, doneOn)}
                  style={({ pressed }) => [
                    styles.row,
                    { borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        borderColor: done ? theme.primary : theme.border,
                        backgroundColor: done ? theme.primary : 'transparent',
                      },
                    ]}
                  >
                    {done ? <Text style={styles.checkmark}>✓</Text> : null}
                  </View>

                  <View style={styles.rowText}>
                    <Text variant="bodyBold" color={done ? 'textSecondary' : 'text'}>
                      {def.title}
                      {def.optional ? ' · по показаниям' : ''}
                    </Text>
                    <Text variant="small" color="textMuted">
                      {done && doneOn
                        ? `Сделана ${formatDoneDate(doneOn)}`
                        : def.details
                          ? def.details
                          : due
                            ? 'Срок подошёл'
                            : 'Ещё впереди'}
                    </Text>
                  </View>

                  {due ? (
                    <View style={[styles.badge, { backgroundColor: theme.backgroundSelected }]}>
                      <Text variant="caption" style={{ color: theme.primary }}>
                        пора
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </Card>
        </View>
      ))}

      <Text variant="caption" color="textMuted" center>
        {VACCINATION_DISCLAIMER}
      </Text>
    </Screen>
  );
}

function formatDoneDate(date: string): string {
  const parsed = parseDateOnly(date);
  return `${String(parsed.getDate()).padStart(2, '0')}.${String(parsed.getMonth() + 1).padStart(2, '0')}.${parsed.getFullYear()}`;
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  groupTitle: { letterSpacing: 0.6, marginLeft: Spacing.one },
  card: { paddingVertical: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 64,
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: { color: '#fff', fontSize: 15, fontWeight: '700' },
  rowText: { flex: 1, gap: 2 },
  badge: { paddingHorizontal: Spacing.two, paddingVertical: 2, borderRadius: 999 },
});
