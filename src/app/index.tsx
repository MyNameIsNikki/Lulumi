import { Redirect } from 'expo-router';

import { LoadingScreen } from '@/components/loading-screen';
import { route } from '@/lib/navigation';
import { useAppStore } from '@/store/app-store';

/** Точка входа: либо онбординг, либо дашборд. */
export default function IndexScreen() {
  const status = useAppStore((state) => state.status);
  const hasChild = useAppStore((state) => state.children.length > 0);

  if (status === 'idle' || status === 'loading') {
    return <LoadingScreen />;
  }

  return <Redirect href={hasChild ? route('/today') : route('/onboarding')} />;
}
