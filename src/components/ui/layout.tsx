import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Text } from './text';

export interface ScreenProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  /** Отступ снизу под таб-бар: в табах он больше, в модалках — обычный. */
  withTabBar?: boolean;
  headerRight?: ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
}

/** Базовая обёртка экрана: безопасные отступы, заголовок, скролл. */
export function Screen({
  title,
  subtitle,
  children,
  withTabBar = true,
  headerRight,
  scroll = true,
  contentStyle,
}: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = (withTabBar ? BottomTabInset : 0) + insets.bottom + Spacing.four;

  const header =
    title || subtitle || headerRight ? (
      <View style={styles.header}>
        <View style={styles.headerText}>
          {title ? <Text variant="title">{title}</Text> : null}
          {subtitle ? (
            <Text variant="small" color="textSecondary">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {headerRight}
      </View>
    ) : null;

  const content = (
    <View style={[styles.content, { paddingBottom: bottom }, contentStyle]}>
      {header}
      {children}
    </View>
  );

  if (!scroll) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background, paddingTop: insets.top }]}>
        {content}
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ paddingTop: insets.top }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {content}
    </ScrollView>
  );
}

/** Карточка-секция с мягкой границей. */
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Заголовок секции внутри экрана. */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <Text variant="heading">{children}</Text>
      {action}
    </View>
  );
}

export interface ListRowProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  destructive?: boolean;
  style?: ViewStyle;
}

/** Строка списка с областью нажатия не меньше 56pt. */
export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  destructive,
  style,
}: ListRowProps) {
  const theme = useTheme();

  const body = (
    <View style={styles.rowInner}>
      {leading ? <View style={styles.rowLeading}>{leading}</View> : null}
      <View style={styles.rowText}>
        <Text variant="bodyBold" color={destructive ? 'danger' : 'text'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="small" color="textSecondary" style={styles.rowSubtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ? <View style={styles.rowTrailing}>{trailing}</View> : null}
    </View>
  );

  if (!onPress) {
    return <View style={[styles.row, { borderBottomColor: theme.border }, style]}>{body}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.border, backgroundColor: pressed ? theme.backgroundElement : 'transparent' },
        style,
      ]}
    >
      {body}
    </Pressable>
  );
}

/** Пустое состояние: короткое объяснение вместо пустого экрана. */
export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: string;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      {icon ? <Text style={styles.emptyIcon}>{icon}</Text> : null}
      <Text variant="heading" center>
        {title}
      </Text>
      {body ? (
        <Text variant="small" color="textSecondary" center style={styles.emptyBody}>
          {body}
        </Text>
      ) : null}
      {action ? <View style={styles.emptyAction}>{action}</View> : null}
    </View>
  );
}

/** Прокручиваемая горизонтальная полоса чипов. */
export function ChipRow(props: ScrollViewProps & { children: ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipRow}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingTop: Spacing.three,
  },
  headerText: { flex: 1, gap: Spacing.one },
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  row: {
    minHeight: 56,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.two,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.two,
  },
  rowLeading: { width: 32, alignItems: 'center' },
  rowText: { flex: 1, gap: Spacing.half },
  rowSubtitle: { flexShrink: 1 },
  rowTrailing: { alignItems: 'flex-end' },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  emptyIcon: { fontSize: 40 },
  emptyBody: { maxWidth: 340 },
  emptyAction: { marginTop: Spacing.two },
  chipRow: { gap: Spacing.two, paddingVertical: Spacing.half },
});
