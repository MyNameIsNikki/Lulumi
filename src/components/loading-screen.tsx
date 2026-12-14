import { ActivityIndicator, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

/** Заглушка на время открытия базы — вместо мигания пустого экрана. */
export function LoadingScreen() {
  const theme = useTheme();

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.background,
      }}
    >
      <ActivityIndicator color={theme.primary} size="large" />
    </View>
  );
}
