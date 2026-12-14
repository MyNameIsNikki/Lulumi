import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/fields';
import { Card, EmptyState, Screen, SectionTitle } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { ageParts } from '@/domain/datetime';
import {
  AGE_BANDS,
  ageBandFor,
  articleAgeLabel,
  articlesForBand,
  activitiesForBand,
} from '@/domain/learn';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';
import { useActiveChild } from '@/store/app-store';

export default function LearnScreen() {
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{ band?: string }>();
  const child = useActiveChild();

  const ageMonths = useMemo(() => {
    if (!child) return 0;
    const parts = ageParts(child.birthDate);
    return Math.max(0, parts.years * 12 + parts.months);
  }, [child]);

  const [bandId, setBandId] = useState(() => params.band ?? ageBandFor(ageMonths).id);

  const articles = useMemo(() => articlesForBand(bandId), [bandId]);
  const activities = useMemo(() => activitiesForBand(bandId), [bandId]);

  return (
    <Screen
      title="Развитие"
      subtitle={child ? `${child.name}: ${ageMonths} мес` : 'Статьи и игры по возрасту'}
      headerRight={
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />
      }
    >
      <View style={styles.chips}>
        {AGE_BANDS.map((band) => (
          <Chip
            key={band.id}
            label={band.label}
            selected={band.id === bandId}
            onPress={() => setBandId(band.id)}
          />
        ))}
      </View>

      <SectionTitle>Читать</SectionTitle>
      {articles.length === 0 ? (
        <EmptyState icon="📚" title="Пока пусто" body="Для этого возраста статей пока нет." />
      ) : (
        <Card style={styles.card}>
          {articles.map((article, index) => (
            <View key={article.id}>
              {index > 0 ? (
                <View style={[styles.divider, { backgroundColor: theme.border }]} />
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={article.title}
                onPress={() => router.push(route(`/article/${article.id}`))}
                style={({ pressed }) => [styles.articleRow, pressed && styles.pressed]}
              >
                <View style={styles.articleText}>
                  <Text variant="bodyBold">{article.title}</Text>
                  <Text variant="small" color="textSecondary">
                    {article.summary}
                  </Text>
                  <Text variant="caption" color="textMuted">
                    {article.readMinutes} мин · {articleAgeLabel(article)}
                  </Text>
                </View>
                <Text variant="small" color="textMuted">
                  ›
                </Text>
              </Pressable>
            </View>
          ))}
        </Card>
      )}

      <SectionTitle>Играть</SectionTitle>
      {activities.length === 0 ? (
        <EmptyState icon="🧸" title="Пока пусто" body="Для этого возраста игр пока нет." />
      ) : (
        <View style={styles.grid}>
          {activities.map((activity) => (
            <Pressable
              key={activity.id}
              accessibilityRole="button"
              accessibilityLabel={activity.title}
              onPress={() => router.push(route(`/activity/${activity.id}`))}
              style={({ pressed }) => [
                styles.tile,
                { backgroundColor: theme.backgroundElement },
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.tileEmoji}>{activity.emoji}</Text>
              <Text variant="bodyBold" numberOfLines={2}>
                {activity.title}
              </Text>
              <Text variant="caption" color="textMuted">
                {activity.minutes} мин · {activity.skills[0]}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one },
  card: { paddingVertical: Spacing.one },
  divider: { height: StyleSheet.hairlineWidth },
  articleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    minHeight: 64,
  },
  articleText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  tile: {
    width: '48%',
    borderRadius: Radius.lg,
    padding: Spacing.three,
    gap: Spacing.one,
    minHeight: 124,
  },
  tileEmoji: { fontSize: 28 },
});
