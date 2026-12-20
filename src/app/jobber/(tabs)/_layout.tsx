import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/tab-bar';
import { openWithAccount } from '@/hooks/use-account';
import { useUnread } from '@/hooks/use-unread';
import { useTheme } from '@/theme/use-theme';

export default function JobberTabs() {
  const { colors } = useTheme();
  const unread = useUnread('jobber') > 0;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        sceneStyle: { backgroundColor: colors.background },
      }}
      tabBar={(props) => (
        <TabBar
          {...props}
          tabs={{
            index: { label: 'Accueil', icon: 'house' },
            bookings: { label: 'Prestations', icon: 'calendar' },
            messages: { label: 'Messages', icon: 'message', unread },
            profile: { label: 'Profil', icon: 'user' },
          }}
          onPublish={() => openWithAccount('offer', '/jobber/service')}
        />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="messages" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
