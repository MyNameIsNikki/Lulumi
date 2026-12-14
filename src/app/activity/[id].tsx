import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, EmptyState, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { ACTIVITIES, ACTIVITY_DISCLAIMER, activityById } from '@/content/activities';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';

export default function ActivityScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const activity = typeof id === 'string' ? activityById(id) : undefined;

  if (!activity) {
    return (
      <Screen
        title="Занятие"
        headerRight={
          <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />
        }
      >
        <EmptyState icon="🧸" title="Не найдено" body="Похоже, занятие больше недоступно." />
      </Screen>
    );
  }

  const next = ACTIVITIES[(ACTIVITIES.findIndex((item) => item.id === activity.id) + 1) % ACTIVITIES.length];

  return (
    <Screen
      title={activity.title}
      subtitle={`${activity.ageMonths[0]}–${activity.ageMonths[1]} мес · ${activity.minutes} мин`}
      headerRight={
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />
      }
    >
      <View style={styles.hero}>
        <Text style={styles.emoji}>{activity.emoji}</Text>
        <Text variant="small" color="textSecondary">
          {activity.skills.join(' · ')}
        </Text>
      </View>

      <SectionTitle>Понадобится</SectionTitle>
      <View style={styles.chips}>
        {activity.materials.map((item) => (
          <View
            key={item}
            style={[styles.chip, { backgroundColor: theme.backgroundElement }]}
          >
            <Text variant="small">{item}</Text>
          </View>
        ))}
      </View>

      <SectionTitle>Как играть</SectionTitle>
      <Card style={styles.card}>
        {activity.steps.map((step, index) => (
          <View key={index} style={styles.stepRow}>
            <View style={[styles.stepNumber, { backgroundColor: theme.primary }]}>
              <Text variant="small" style={{ color: theme.onPrimary }}>
                {index + 1}
              </Text>
            </View>
            <Text variant="body" style={styles.stepText}>
              {step}
            </Text>
          </View>
        ))}
      </Card>

      {activity.tip ? (
        <Card style={{ ...styles.tip, backgroundColor: theme.backgroundElement }}>
          <Text variant="small" color="textSecondary">
            {activity.tip}
          </Text>
        </Card>
      ) : null}

      <Text variant="caption" color="textMuted" style={styles.disclaimer}>
        {ACTIVITY_DISCLAIMER}
      </Text>

      {next.id !== activity.id ? (
        <Button
          label={`Ещё: ${next.title}`}
          variant="secondary"
          onPress={() => router.replace(route(`/activity/${next.id}`))}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.one, paddingVertical: Spacing.two },
  emoji: { fontSize: 56 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one },
  chip: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, borderRadius: 999 },
  card: { gap: Spacing.three },
  stepRow: { flexDirection: 'row', gap: Spacing.three, alignItems: 'flex-start' },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1, lineHeight: 24 },
  tip: { marginTop: Spacing.one },
  disclaimer: { paddingHorizontal: Spacing.two },
});
