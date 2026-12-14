import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Text, type TextVariant } from './text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  /** Размер: md — 56pt (основной), sm — 44pt (компактный в карточках). */
  size?: 'md' | 'sm';
  icon?: string;
  fullWidth?: boolean;
  color?: ThemeColor;
  textVariant?: TextVariant;
}

/** Кнопка с гарантированной областью нажатия не меньше 44pt. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  size = 'md',
  icon,
  fullWidth,
  textVariant,
}: ButtonProps) {
  const theme = useTheme();
  const height = size === 'md' ? 56 : 44;

  const palette: Record<ButtonVariant, { background: string; text: string; border: string }> = {
    primary: { background: theme.primary, text: theme.onPrimary, border: theme.primary },
    secondary: {
      background: theme.backgroundElement,
      text: theme.text,
      border: theme.border,
    },
    ghost: { background: 'transparent', text: theme.textSecondary, border: 'transparent' },
    danger: { background: 'transparent', text: theme.danger, border: theme.danger },
  };

  const colors = palette[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          backgroundColor: colors.background,
          borderColor: colors.border,
          opacity: isDisabled ? 0.45 : pressed ? 0.75 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          paddingHorizontal: size === 'md' ? Spacing.four : Spacing.three,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <View style={styles.content}>
          {icon ? <Text style={styles.icon}>{icon}</Text> : null}
          <Text
            variant={textVariant ?? (size === 'md' ? 'bodyBold' : 'small')}
            style={{ color: colors.text }}
            numberOfLines={1}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  label: {
    textAlign: 'center',
  },
  icon: {
    fontSize: 18,
  },
});
