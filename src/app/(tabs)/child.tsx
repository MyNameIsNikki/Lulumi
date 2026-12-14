import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { GrowthChart } from '@/components/growth-chart';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/fields';
import { Card, EmptyState, ListRow, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { expectationForAge } from '@/content/expectations';
import { milestonesAroundAge } from '@/content/milestones';
import { ageParts, formatAge, parseDateOnly, toDateOnly } from '@/domain/datetime';
import {
  GROWTH_METRIC_LABELS,
  GROWTH_METRIC_UNITS,
  assessGrowth,
  growthPoints,
  latestPoint,
  type GrowthMetric,
} from '@/domain/growth';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';
import { useActiveChild, useAppStore } from '@/store/app-store';

const METRICS: GrowthMetric[] = ['weight', 'height', 'head'];

export default function ChildScreen() {
  const router = useRouter();
  const theme = useTheme();
  const child = useActiveChild();
  const entries = useAppStore((state) => state.entries);
  const milestones = useAppStore((state) => state.milestones);
  const memories = useAppStore((state) => state.memories);
  const toggleMilestone = useAppStore((state) => state.toggleMilestone);
  const [metric, setMetric] = useState<GrowthMetric>('weight');

  const ageMonths = child ? (() => {
    const parts = ageParts(child.birthDate);
    return parts.years * 12 + parts.months;
  })() : 0;

  const points = useMemo(() => (child ? growthPoints(child, entries) : null), [child, entries]);
  const metricPoints = points ? points[metric] : [];
  const last = latestPoint(metricPoints);
  const assessment =
    child && last ? assessGrowth(metric, child.sex, last.value, last.ageDays) : null;
  const expectation = expectationForAge(ageMonths);
  const relevantMilestones = milestonesAroundAge(ageMonths);

  if (!child) {
    return (
      <Screen>
        <EmptyState icon="🌱" title="Нет профиля" body="Создайте профиль ребёнка, чтобы продолжить." />
      </Screen>
    );
  }

  return (
    <Screen
      title={child.name}
      subtitle={`${formatAge(child.birthDate)} · род. ${format(parseDateOnly(child.birthDate), 'd MMMM yyyy', { locale: ru })}`}
    >
      <Card>
        <ListRow
          title="Профиль и настройки"
          subtitle={
            child.gestationalWeeks && child.gestationalWeeks < 37
              ? `Недоношенность: ${child.gestationalWeeks} нед — рост оценивается с поправкой`
              : child.sex === 'male'
                ? 'Мальчик'
                : 'Девочка'
          }
          trailing={<Text variant="small" color="textMuted">›</Text>}
          onPress={() => router.push(route('/settings'))}
        />
      </Card>

      <SectionTitle
        action={
          <Button label="Добавить" variant="ghost" size="sm" onPress={() => router.push(route('/growth-new'))} />
        }
      >
        Рост и вес
      </SectionTitle>

      <View style={styles.chips}>
        {METRICS.map((item) => (
          <Chip
            key={item}
            label={GROWTH_METRIC_LABELS[item]}
            selected={metric === item}
            onPress={() => setMetric(item)}
          />
        ))}
      </View>

      {metricPoints.length === 0 ? (
        <Card>
          <Text variant="small" color="textSecondary">
            Добавьте первое измерение — на графике появятся нормы ВОЗ (−2σ, медиана, +2σ), а под ним
            оценка «в типичном диапазоне» или мягкая подсказка обсудить с педиатром.
          </Text>
          <Button
            label="Записать измерение"
            variant="secondary"
            onPress={() => router.push(route('/growth-new'))}
          />
        </Card>
      ) : (
        <Card>
          <View style={styles.growthHeader}>
            <View style={styles.growthValue}>
              <Text variant="title">
                {last ? `${last.value} ${GROWTH_METRIC_UNITS[metric]}` : '—'}
              </Text>
              <Text variant="small" color="textMuted">
                {last ? `в ${formatAge(child.birthDate, new Date(last.at))}` : ''}
              </Text>
            </View>
            {assessment ? (
              <View style={[styles.assessment, { backgroundColor: theme.backgroundSelected }]}>
                <Text variant="caption" color="textSecondary">
                  {assessment.label}
                </Text>
                <Text variant="caption" color="textMuted">
                  z {assessment.zScore} · {assessment.percentile}-й перцентиль
                </Text>
              </View>
            ) : null}
          </View>
          <GrowthChart metric={metric} sex={child.sex} points={metricPoints} />
          <Text variant="caption" color="textMuted">
            Кривые — стандарты ВОЗ для здоровых детей. Это ориентир, а не диагноз.
          </Text>
        </Card>
      )}

      <SectionTitle>Вехи развития</SectionTitle>
      <Card style={styles.milestoneCard}>
        {relevantMilestones.map((definition) => {
          const achieved = milestones.some(
            (item) => item.defId === definition.id && item.achievedOn !== null,
          );
          return (
            <Pressable
              key={definition.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: achieved }}
              onPress={() =>
                toggleMilestone(
                  definition.id,
                  !achieved,
                  !achieved ? toDateOnly() : undefined,
                )
              }
              style={({ pressed }) => [
                styles.milestoneRow,
                { borderBottomColor: theme.border, backgroundColor: pressed ? theme.backgroundElement : 'transparent' },
              ]}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    borderColor: achieved ? theme.primary : theme.border,
                    backgroundColor: achieved ? theme.primary : 'transparent',
                  },
                ]}
              >
                {achieved ? <Text color="onPrimary" style={styles.check}>✓</Text> : null}
              </View>
              <View style={styles.milestoneText}>
                <Text variant="body" color={achieved ? 'textSecondary' : 'text'}>
                  {definition.title}
                </Text>
                <Text variant="caption" color="textMuted">
                  {definition.fromMonth}–{definition.toMonth} мес
                </Text>
              </View>
            </Pressable>
          );
        })}
        {relevantMilestones.length === 0 ? (
          <Text variant="small" color="textSecondary">
            Для этого возраста вех в библиотеке пока нет — раздел развивается дальше.
          </Text>
        ) : null}
      </Card>

      <SectionTitle>Что ожидать</SectionTitle>
      <Card>
        <Text variant="heading">{expectation.title}</Text>
        {expectation.points.map((point) => (
          <Text key={point} variant="small" color="textSecondary">
            · {point}
          </Text>
        ))}
        {expectation.checkWithDoctor ? (
          <Text variant="caption" color="textMuted">
            {expectation.checkWithDoctor}
          </Text>
        ) : null}
      </Card>
      <Button
        label="Статьи и игры для этого возраста"
        variant="secondary"
        onPress={() => router.push(route('/learn'))}
      />

      <SectionTitle
        action={
          <Button label="Добавить" variant="ghost" size="sm" onPress={() => router.push(route('/memory-new'))} />
        }
      >
        Дневник
      </SectionTitle>

      {memories.length === 0 ? (
        <Card>
          <Text variant="small" color="textSecondary">
            Первые достижения, смешные моменты, фото — всё, что хочется вспомнить через год.
          </Text>
          <Button
            label="Добавить воспоминание"
            variant="secondary"
            onPress={() => router.push(route('/memory-new'))}
          />
        </Card>
      ) : (
        <Card style={styles.memoryCard}>
          {memories.map((memory) => (
            <View key={memory.id} style={[styles.memoryRow, { borderBottomColor: theme.border }]}>
              {memory.photoUris.length > 0 ? (
                <Image source={{ uri: memory.photoUris[0] }} style={styles.memoryPhoto} contentFit="cover" />
              ) : (
                <View style={[styles.memoryPhoto, styles.memoryPhotoEmpty, { backgroundColor: theme.backgroundElement }]}>
                  <Text style={styles.memoryEmoji}>💛</Text>
                </View>
              )}
              <View style={styles.memoryText}>
                <Text variant="bodyBold">{memory.title ?? 'Воспоминание'}</Text>
                <Text variant="small" color="textSecondary" numberOfLines={2}>
                  {memory.text ?? format(parseDateOnly(memory.occurredOn), 'd MMMM yyyy', { locale: ru })}
                </Text>
                <Text variant="caption" color="textMuted">
                  {format(parseDateOnly(memory.occurredOn), 'd MMMM yyyy', { locale: ru })}
                </Text>
              </View>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  growthHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  growthValue: { gap: Spacing.half },
  assessment: {
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    alignItems: 'flex-end',
    gap: 2,
    maxWidth: 200,
  },
  milestoneCard: { paddingVertical: Spacing.one },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 56,
    paddingHorizontal: Spacing.two,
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
  milestoneText: { flex: 1, gap: 1 },
  memoryCard: { paddingVertical: Spacing.one },
  memoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  memoryPhoto: { width: 56, height: 56, borderRadius: Radius.md },
  memoryPhotoEmpty: { alignItems: 'center', justifyContent: 'center' },
  memoryEmoji: { fontSize: 24 },
  memoryText: { flex: 1, gap: 2 },
});
