import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';

import { ToastHost } from '@/components/toast';
import { services } from '@/services';
import { useSession } from '@/state/session';
import { duration } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

SplashScreen.preventAutoHideAsync();

// Les données ne changent que par nos actions : `services.subscribe` prévient quand les relire.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: Infinity, retry: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});

/** Vrai quand la session et les données enregistrées sur le téléphone sont relues. */
function useStorageReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const session = useSession.persist.hasHydrated()
      ? Promise.resolve()
      : new Promise<void>((resolve) => useSession.persist.onFinishHydration(() => resolve()));
    Promise.all([session, services.ready()]).finally(() => setReady(true));
    return services.subscribe(() => queryClient.invalidateQueries());
  }, []);
  return ready;
}

export default function RootLayout() {
  const { colors, dark } = useTheme();
  const ready = useStorageReady();
  const still = useReducedMotion();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        {ready && (
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              // « Réduire les animations » : un fondu remplace le glissement.
              animation: still ? 'fade' : 'simple_push',
              animationDuration: duration.screen,
            }}
          >
            {/* La photo touchée grandit : la page apparaît en fondu derrière elle. */}
            <Stack.Screen name="jobber/listing/[id]" options={{ animation: 'fade' }} />
            <Stack.Screen name="person/[id]" options={{ animation: 'fade' }} />
          </Stack>
        )}
        <ToastHost />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
