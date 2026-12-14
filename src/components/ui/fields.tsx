import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { MIN_TAP, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Text } from './text';

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
      {children}
      {hint ? (
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export function TextField({
  label,
  hint,
  ...props
}: TextInputProps & { label?: string; hint?: string }) {
  const theme = useTheme();
  const { style, multiline, ...rest } = props;

  const input = (
    <TextInput
      placeholderTextColor={theme.textMuted}
      selectionColor={theme.primary}
      multiline={multiline}
      style={[
        styles.input,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
          color: theme.text,
          minHeight: multiline ? 96 : MIN_TAP,
          textAlignVertical: multiline ? 'top' : 'center',
          paddingVertical: multiline ? Spacing.two : 0,
        },
        style,
      ]}
      {...rest}
    />
  );

  if (!label && !hint) return input;

  return (
    <View style={styles.field}>
      {label ? (
        <Text variant="caption" color="textSecondary">
          {label}
        </Text>
      ) : null}
      {input}
      {hint ? (
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  /** Эмодзи или короткий символ перед текстом. */
  icon?: string;
}

/** Крупный чип: используется для выбора типа кормления, качества сна и т.п. */
export function Chip({ label, selected, onPress, icon }: ChipProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.primary : theme.backgroundElement,
          borderColor: selected ? theme.primary : theme.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      {icon ? (
        <Text style={styles.chipIcon} color={selected ? 'onPrimary' : 'textSecondary'}>
          {icon}
        </Text>
      ) : null}
      <Text variant="small" color={selected ? 'onPrimary' : 'text'} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}

/** Плюс/минус с крупными кнопками — ввод объёма одной рукой, без клавиатуры. */
export function Stepper({ value, onChange, step = 10, min = 0, max = 2000, suffix }: StepperProps) {
  const theme = useTheme();

  const clamp = (next: number) => Math.max(min, Math.min(max, Math.round(next)));

  return (
    <View style={styles.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Уменьшить"
        onPress={() => onChange(clamp(value - step))}
        style={({ pressed }) => [
          styles.stepperButton,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text variant="heading">−</Text>
      </Pressable>

      <View style={styles.stepperValue}>
        <Text variant="title">
          {value}
          {suffix ? (
            <Text variant="small" color="textSecondary">
              {' '}
              {suffix}
            </Text>
          ) : null}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Увеличить"
        onPress={() => onChange(clamp(value + step))}
        style={({ pressed }) => [
          styles.stepperButton,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text variant="heading">＋</Text>
      </Pressable>
    </View>
  );
}

/** Переключатель «включено/выключено» в виде трека. */
export function Toggle({
  value,
  onChange,
  label,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}) {
  const theme = useTheme();

  const track = (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={[
        styles.toggle,
        { backgroundColor: value ? theme.primary : theme.backgroundSelected },
      ]}
    >
      <View
        style={[
          styles.toggleThumb,
          {
            backgroundColor: value ? theme.onPrimary : theme.surface,
            alignSelf: value ? 'flex-end' : 'flex-start',
          },
        ]}
      />
    </Pressable>
  );

  if (!label) return track;

  return (
    <View style={styles.toggleRow}>
      <Text variant="body" style={styles.toggleLabel}>
        {label}
      </Text>
      {track}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.two },
  input: {
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    fontSize: 17,
    fontWeight: '500',
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  chipIcon: { fontSize: 16 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  stepperButton: {
    width: MIN_TAP,
    height: MIN_TAP,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: { flex: 1, alignItems: 'center' },
  toggle: {
    width: 52,
    height: 32,
    borderRadius: Radius.pill,
    padding: 3,
    justifyContent: 'center',
  },
  toggleThumb: { width: 26, height: 26, borderRadius: Radius.pill },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    minHeight: MIN_TAP,
  },
  toggleLabel: { flex: 1 },
});
