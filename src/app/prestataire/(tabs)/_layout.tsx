import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/tab-bar';
import { openWithAccount } from '@/hooks/use-account';
import { useTheme } from '@/theme/use-theme';

export default function PrestataireTabs() {
  const { colors } = useTheme();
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
            find: { label: 'Trouver', icon: 'users' },
            listings: { label: 'Annonces', icon: 'clipboard' },
            profile: { label: 'Profil', icon: 'user' },
          }}
          onPublish={() => openWithAccount('publish', '/prestataire/publish')}
        />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="find" />
      <Tabs.Screen name="listings" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
