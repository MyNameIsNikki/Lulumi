import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { TimelineItem } from '@/components/timeline-item';
import { Button } from '@/components/ui/button';
import { Card, EmptyState, ListRow, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { VACCINATIONS, VACCINATION_DISCLAIMER } from '@/content/vaccinations';
import type { EntryKind } from '@/db/types';
import { ageParts, formatAge } from '@/domain/datetime';
import { route } from '@/lib/navigation';
import { useActiveChild, useAppStore } from '@/store/app-store';

const HEALTH_KINDS: EntryKind[] = ['temperature', 'med', 'symptom'];

export default function HealthScreen() {
  const router = useRouter();
  const child = useActiveChild();
  const entries = useAppStore((state) => state.entries);
  const health = useAppStore((state) => state.health);
  const vaccinations = useAppStore((state) => state.vaccinations);

  const recent = useMemo(
    () =>
      entries
        .filter((entry) => HEALTH_KINDS.includes(entry.kind))
        .sort((a, b) => b.startedAt - a.startedAt)
        .slice(0, 6),
    [entries],
  );

  const ageMonths = useMemo(() => {
    if (!child) return 0;
    const parts = ageParts(child.birthDate);
    return parts.years * 12 + parts.months + parts.days / 30.44;
  }, [child]);

  const due = useMemo(
    () => VACCINATIONS.filter((def) => def.ageMonths <= Math.max(0, ageMonths) + 0.5),
    [ageMonths],
  );
  const doneIds = new Set(vaccinations.map((item) => item.defId));
  const doneDue = due.filter((def) => doneIds.has(def.id)).length;

  if (!child) {
    return (
      <Screen title="Здоровье" withTabBar={false}>
        <EmptyState icon="🩺" title="Нет профиля ребёнка" body="Создайте профиль на первом экране." />
      </Screen>
    );
  }

  const allergies = health?.allergies ?? [];
  const doctorPhone = health?.doctorPhone ?? health?.emergencyPhone ?? null;

  return (
    <Screen
      title="Здоровье"
      subtitle={`${child.name}, ${formatAge(child.birthDate)}`}
      withTabBar={false}
      headerRight={<Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />}
    >
      <Card style={styles.emergencyCard}>
        <Text variant="small" color="textMuted" style={styles.eyebrow}>
          ЭКСТРЕННАЯ ИНФОРМАЦИЯ
        </Text>
        <Text variant="heading">
          {allergies.length > 0 ? `Аллергии: ${allergies.join(', ')}` : 'Аллергии не указаны'}
        </Text>
        {health?.bloodType ? (
          <Text variant="small" color="textSecondary">
            Группа крови: {health.bloodType}
          </Text>
        ) : null}
        <View style={styles.emergencyActions}>
          <Button
            label="Экстренная карточка"
            variant="secondary"
            size="sm"
            onPress={() => router.push(route('/emergency-card'))}
          />
          {doctorPhone ? (
            <Button
              label="Позвонить врачу"
              variant="ghost"
              size="sm"
              onPress={() => Linking.openURL(`tel:${doctorPhone.replace(/[^\d+]/g, '')}`)}
            />
          ) : null}
        </View>
      </Card>

      <SectionTitle>Медкарта</SectionTitle>
      <Card style={styles.listCard}>
        <ListRow
          title="Медкарта"
          subtitle={
            health
              ? 'Аллергии, диагнозы, лекарства, врач'
              : 'Заполните один раз — пригодится на приёме'
          }
          leading="📋"
          onPress={() => router.push(route('/medical-card'))}
        />
        <ListRow
          title="Прививки"
          subtitle={`Сделано ${doneDue} из ${due.length} по возрасту`}
          leading="💉"
          onPress={() => router.push(route('/vaccinations'))}
        />
      </Card>

      <SectionTitle>Записать сейчас</SectionTitle>
      <View style={styles.quickRow}>
        <Button
          label="🌡️ Температура"
          variant="secondary"
          size="sm"
          onPress={() => router.push(route('/log-temperature'))}
        />
        <Button
          label="💊 Лекарство"
          variant="secondary"
          size="sm"
          onPress={() => router.push(route('/log-med'))}
        />
        <Button
          label="🩺 Симптомы"
          variant="secondary"
          size="sm"
          onPress={() => router.push(route('/log-symptom'))}
        />
      </View>

      <SectionTitle>История здоровья</SectionTitle>
      {recent.length === 0 ? (
        <EmptyState
          icon="🌡️"
          title="Пока нет записей"
          body="Температура, лекарства и симптомы появятся здесь по мере ввода."
        />
      ) : (
        <Card style={styles.listCard}>
          {recent.map((entry) => (
            <TimelineItem
              key={entry.id}
              entry={entry}
              onPress={() => router.push(route(`/entry/${entry.id}`))}
            />
          ))}
        </Card>
      )}

      <Text variant="caption" color="textMuted" center style={styles.disclaimer}>
        {VACCINATION_DISCLAIMER}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emergencyCard: { gap: Spacing.two },
  eyebrow: { letterSpacing: 0.6 },
  emergencyActions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginTop: Spacing.one },
  listCard: { paddingVertical: Spacing.one },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  disclaimer: { marginTop: Spacing.three, paddingHorizontal: Spacing.three },
});
