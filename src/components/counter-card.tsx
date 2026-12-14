import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Text } from './ui/text';

interface CounterCardProps {
  icon: string;
  label: string;
  value: string;
  hint?: string;
  color: ThemeColor;
  onPress: () => void;
  /** Активный таймер — карточка подсвечивается. */
  active?: boolean;
}

/** Карточка-счётчик на дашборде: последнее событие и сколько прошло. */
export function CounterCard({
  icon,
  label,
  value,
  hint,
  color,
  onPress,
  active,
}: CounterCardProps) {
  const theme = useTheme();
  const accent = theme[color];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: active ? theme.backgroundSelected : theme.surface,
          borderColor: active ? accent : theme.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        {active ? <View style={[styles.dot, { backgroundColor: accent }]} /> : null}
      </View>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
      <Text variant="bodyBold" numberOfLines={1} style={{ color: accent }}>
        {value}
      </Text>
      {hint ? (
        <Text variant="caption" color="textMuted" numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 104,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.half,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.half,
  },
  icon: { fontSize: 20 },
  dot: { width: 8, height: 8, borderRadius: Radius.pill },
});
