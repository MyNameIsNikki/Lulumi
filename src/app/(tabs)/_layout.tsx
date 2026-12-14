import { Tabs } from 'expo-router';

import { AppTabBar } from '@/components/tabs-bar';
import { useTheme } from '@/hooks/use-theme';

export default function TabsLayout() {
  const theme = useTheme();

  return (
    <Tabs
      tabBar={(props) => <AppTabBar state={props.state} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.background },
      }}
    >
      <Tabs.Screen name="today" options={{ title: 'Сегодня' }} />
      <Tabs.Screen name="timeline" options={{ title: 'Лента' }} />
      <Tabs.Screen name="child" options={{ title: 'Ребёнок' }} />
      <Tabs.Screen name="more" options={{ title: 'Ещё' }} />
    </Tabs>
  );
}
