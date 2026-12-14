import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { route } from '@/lib/navigation';

import { Text } from './ui/text';

const TABS = [
  { name: 'today', label: 'Сегодня', icon: '☀️' },
  { name: 'timeline', label: 'Лента', icon: '🕘' },
  { name: 'child', label: 'Ребёнок', icon: '👶' },
  { name: 'more', label: 'Ещё', icon: '⋯' },
] as const;

interface AppTabBarProps {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
}

/**
 * Нижняя навигация с центральной кнопкой ввода.
 *
 * Четыре таба и «＋» по центру: основной сценарий — открыть приложение и
 * записать кормление, не проходя по меню.
 */
export function AppTabBar({ state }: AppTabBarProps) {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const activeRoute = state.routes[state.index]?.name;

  const go = (name: string) => {
    if (name === activeRoute) return;
    router.navigate(route(`/${name}`));
  };

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, Spacing.two) }]}>
      <View style={[styles.bar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        {TABS.slice(0, 2).map((tab) => (
          <TabButton
            key={tab.name}
            label={tab.label}
            icon={tab.icon}
            active={activeRoute === tab.name}
            onPress={() => go(tab.name)}
          />
        ))}

        <View style={styles.fabSlot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Добавить запись"
            onPress={() => router.push('/log')}
            style={({ pressed }) => [
              styles.fab,
              { backgroundColor: theme.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={styles.fabIcon} color="onPrimary">
              ＋
            </Text>
          </Pressable>
        </View>

        {TABS.slice(2).map((tab) => (
          <TabButton
            key={tab.name}
            label={tab.label}
            icon={tab.icon}
            active={activeRoute === tab.name}
            onPress={() => go(tab.name)}
          />
        ))}
      </View>
    </View>
  );
}

function TabButton({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.tab}
    >
      <Text style={[styles.tabIcon, { opacity: active ? 1 : 0.55 }]}>{icon}</Text>
      <Text variant="caption" color={active ? 'primary' : 'textMuted'} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.three,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    minHeight: 64,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 48,
  },
  tabIcon: { fontSize: 20 },
  fabSlot: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fabIcon: { fontSize: 28, lineHeight: 32 },
});
