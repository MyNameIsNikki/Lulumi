import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LoadingScreen } from '@/components/loading-screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { configureNotificationHandler } from '@/lib/notifications';
import { useAppStore } from '@/store/app-store';

export default function RootLayout() {
  const theme = useTheme();
  const status = useAppStore((state) => state.status);
  const error = useAppStore((state) => state.error);
  const init = useAppStore((state) => state.init);

  useEffect(() => {
    configureNotificationHandler();
    void init();
  }, [init]);

  if (status !== 'ready' && status !== 'error') {
    return <LoadingScreen />;
  }

  if (status === 'error') {
    return (
      <SafeAreaProvider>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            padding: Spacing.four,
            gap: Spacing.three,
            backgroundColor: theme.background,
          }}
        >
          <Text variant="title">Не удалось открыть дневник</Text>
          <Text color="textSecondary">
            {error ?? 'Проверьте свободное место на устройстве и попробуйте ещё раз.'}
          </Text>
          <Button label="Повторить" onPress={() => void init()} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="log" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="log-feeding" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="log-sleep" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="log-diaper" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="entry/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="memory-new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="growth-new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="reminder-new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="routine-new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="routine" />
        <Stack.Screen name="checklists" />
        <Stack.Screen name="reminders" />
        <Stack.Screen name="checklist/[id]" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="health" />
        <Stack.Screen name="medical-card" />
        <Stack.Screen name="emergency-card" />
        <Stack.Screen name="vaccinations" />
        <Stack.Screen name="log-temperature" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="log-med" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="log-symptom" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="learn" />
        <Stack.Screen name="insights" />
        <Stack.Screen name="article/[id]" />
        <Stack.Screen name="activity/[id]" />
      </Stack>
    </SafeAreaProvider>
  );
}
