import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';

const OPTIONS = [
  { icon: '🍼', title: 'Кормление', subtitle: 'Грудь, бутылочка или прикорм', path: '/log-feeding' },
  { icon: '🌙', title: 'Сон', subtitle: 'Таймер или готовый интервал', path: '/log-sleep' },
  { icon: '🧷', title: 'Подгузник', subtitle: 'Мокрый, грязный или смешанный', path: '/log-diaper' },
  { icon: '📈', title: 'Рост и вес', subtitle: 'Вес, рост, окружность головы', path: '/growth-new' },
  { icon: '📸', title: 'Воспоминание', subtitle: 'Фото и заметка в дневник', path: '/memory-new' },
] as const;

export default function LogScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor: theme.background, paddingBottom: insets.bottom + Spacing.four }]}>
      <View style={styles.handle} />
      <Text variant="title" style={styles.title}>
        Что записать?
      </Text>
      <Text variant="small" color="textSecondary" style={styles.subtitle}>
        Подгузник и кормление сохраняются в один тап.
      </Text>

      <View style={styles.list}>
        {OPTIONS.map((option) => (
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

      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.cancel}>
        <Text variant="bodyBold" color="textSecondary">
          Отмена
        </Text>
      </Pressable>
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
  list: { gap: Spacing.two },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 64,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  optionIcon: { fontSize: 24 },
  optionText: { flex: 1, gap: 1 },
  cancel: { minHeight: 56, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.two },
});
