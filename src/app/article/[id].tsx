import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, EmptyState, Screen } from '@/components/ui/layout';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { ARTICLE_DISCLAIMER, articleById } from '@/content/articles';
import { articleAgeLabel } from '@/domain/learn';
import { useTheme } from '@/hooks/use-theme';

export default function ArticleScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const article = typeof id === 'string' ? articleById(id) : undefined;

  if (!article) {
    return (
      <Screen
        title="Статья"
        headerRight={
          <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />
        }
      >
        <EmptyState icon="📚" title="Не найдено" body="Похоже, статья больше недоступна." />
      </Screen>
    );
  }

  return (
    <Screen
      title={article.title}
      subtitle={`${article.readMinutes} мин · ${articleAgeLabel(article)}`}
      headerRight={
        <Button label="Назад" variant="ghost" size="sm" onPress={() => router.back()} />
      }
    >
      {article.body.map((block, index) => {
        if (block.kind === 'h') {
          return (
            <Text key={index} variant="heading" style={styles.heading}>
              {block.text}
            </Text>
          );
        }
        if (block.kind === 'ul') {
          return (
            <View key={index} style={styles.list}>
              {block.items.map((item, itemIndex) => (
                <View key={itemIndex} style={styles.bulletRow}>
                  <Text variant="body" color="textMuted">
                    •
                  </Text>
                  <Text variant="body" style={styles.bulletText}>
                    {item}
                  </Text>
                </View>
              ))}
            </View>
          );
        }
        if (block.kind === 'note') {
          return (
            <Card key={index} style={{ ...styles.note, backgroundColor: theme.backgroundElement }}>
              <Text variant="small" color="textSecondary">
                {block.text}
              </Text>
            </Card>
          );
        }
        return (
          <Text key={index} variant="body" style={styles.paragraph}>
            {block.text}
          </Text>
        );
      })}

      <Text variant="caption" color="textMuted" style={styles.disclaimer}>
        {ARTICLE_DISCLAIMER}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: Spacing.two },
  paragraph: { lineHeight: 24 },
  list: { gap: Spacing.two },
  bulletRow: { flexDirection: 'row', gap: Spacing.two },
  bulletText: { flex: 1, lineHeight: 24 },
  note: { marginTop: Spacing.two },
  disclaimer: { marginTop: Spacing.two, paddingHorizontal: Spacing.two },
});
