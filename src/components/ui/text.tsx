import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { Type, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type TextVariant = keyof typeof Type;

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: ThemeColor;
  /** Выравнивание по центру — частая потребность в карточках. */
  center?: boolean;
}

/** Текст с токенами типографики. Все размеры заданы в theme.ts. */
export function Text({
  variant = 'body',
  color = 'text',
  center,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();

  return (
    <RNText
      style={[
        Type[variant] as TextStyle,
        { color: theme[color] },
        center ? { textAlign: 'center' as const } : null,
        style,
      ]}
      {...rest}
    />
  );
}
