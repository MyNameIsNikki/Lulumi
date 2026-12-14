import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';

interface Option {
  icon: string;
  title: string;
  subtitle: string;
  path: string;
}

const GROUPS: { title: string; options: Option[] }[] = [
  {
    title: 'Уход',
    options: [
      { icon: '🍼', title: 'Кормление', subtitle: 'Грудь, бутылочка или прикорм', path: '/log-feeding' },
      { icon: '🌙', title: 'Сон', subtitle: 'Уложить сейчас или записать прошлый', path: '/log-sleep' },
      { icon: '🧷', title: 'Подгузник', subtitle: 'Мокрый, грязный или смешанный', path: '/log-diaper' },
    ],
  },
  {
    title: 'Здоровье',
    options: [
      { icon: '🌡️', title: 'Температура', subtitle: 'Измерение и заметка', path: '/log-temperature' },
      { icon: '💊', title: 'Лекарство', subtitle: 'Что и сколько дали', path: '/log-med' },
      { icon: '🩺', title: 'Самочувствие', subtitle: 'Симптомы и наблюдения', path: '/log-symptom' },
    ],
  },
  {
    title: 'Растёт',
    options: [
      { icon: '📈', title: 'Рост и вес', subtitle: 'Вес, рост, окружность головы', path: '/growth-new' },
      { icon: '📸', title: 'Воспоминание', subtitle: 'Фото и заметка', path: '/memory-new' },
    ],
  },
];

export default function LogScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={styles.handle} />
      <Text variant="title" style={styles.title}>
        Что записать?
      </Text>
      <Text variant="small" color="textSecondary" style={styles.subtitle}>
        Подгузник и кормление сохраняются в один тап.
      </Text>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.four }]}
        showsVerticalScrollIndicator={false}
      >
        {GROUPS.map((group) => (
          <View key={group.title} style={styles.group}>
            <Text variant="small" color="textMuted" style={styles.groupTitle}>
              {group.title.toUpperCase()}
            </Text>
            {group.options.map((option) => (
              <Pressable
                key={option.path}
                accessibilityRole="button"
                onPress={() => router.replace(route(option.path))}
                style={({ pressed }) => [
                  styles.option,
                  {
                    backgroundColor: pressed ? theme.backgroundElement : theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={styles.optionIcon}>{option.icon}</Text>
                <View style={styles.optionText}>
                  <Text variant="bodyBold">{option.title}</Text>
                  <Text variant="small" color="textSecondary">
                    {option.subtitle}
                  </Text>
                </View>
                <Text variant="small" color="textMuted">
                  ›
                </Text>
              </Pressable>
            ))}
          </View>
        ))}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.cancel}
        >
          <Text variant="bodyBold" color="textSecondary">
            Отмена
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Spacing.three, paddingTop: Spacing.two, gap: Spacing.two },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#9993',
    marginBottom: Spacing.two,
  },
  title: { marginTop: Spacing.one },
  subtitle: { marginBottom: Spacing.two },
  scroll: { paddingBottom: Spacing.four, gap: Spacing.two },
  group: { gap: Spacing.two, marginBottom: Spacing.one },
  groupTitle: { letterSpacing: 0.6, marginLeft: Spacing.one },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 60,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  optionIcon: { fontSize: 24 },
  optionText: { flex: 1, gap: 1 },
  cancel: { minHeight: 56, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.two },
});
