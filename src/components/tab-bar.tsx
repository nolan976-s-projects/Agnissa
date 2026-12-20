import type { BottomTabBarProps } from 'expo-router/js-tabs';
import * as Haptics from 'expo-haptics';
import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAccount } from '@/hooks/use-account';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Photo } from './avatar';
import { Glass } from './glass';
import { Icon } from './icon';
import { Calendar, ClipboardList, House, MessageCircle, Plus, User, Users } from './icons';
import { FilledTabIcon, type TabIconName } from './tab-icons';
import { Tap } from './tap';

const outlines: Record<TabIconName, LucideIcon> = {
  house: House,
  users: Users,
  calendar: Calendar,
  clipboard: ClipboardList,
  message: MessageCircle,
  user: User,
};

interface TabBarProps extends BottomTabBarProps {
  tabs: Record<string, { label: string; icon: TabIconName; unread?: boolean }>;
  /** Bouton « + » au centre. */
  onPublish: () => void;
}

/** Barre d'onglets flottante en verre, avec « Publier » au centre. */
export function TabBar({ state, emitter, navigateToTab, tabs, onPublish }: TabBarProps) {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const account = useAccount();
  const avatar = account?.user.avatar;
  const items = state.routes.map((route, index) => {
    const { label, icon, unread } = tabs[route.name];
    const focused = state.index === index;
    return (
      <Tap
        key={route.key}
        accessibilityRole="tab"
        accessibilityLabel={unread ? `${label}, nouveau message` : label}
        accessibilityState={{ selected: focused }}
        onPress={() => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        }}
        style={[styles.tab, focused && { backgroundColor: colors.tabActive }]}
      >
        {icon === 'user' && avatar ? (
          <View style={[styles.ring, { borderColor: focused ? colors.primary : 'transparent' }]}>
            <Photo photo={avatar} style={styles.avatar} />
          </View>
        ) : focused ? (
          <FilledTabIcon name={icon} color={colors.primary} />
        ) : (
          <Icon icon={outlines[icon]} size={26} />
        )}
        {unread && (
          <View
            style={[styles.dot, { backgroundColor: colors.dot, borderColor: colors.background }]}
          />
        )}
      </Tap>
    );
  });
  return (
    <Glass accessibilityRole="tablist" style={[styles.bar, { bottom: Math.max(bottom - 10, 14) }]}>
      {items.slice(0, 2)}
      <Tap
        accessibilityLabel="Publier"
        onPress={() => {
          Haptics.selectionAsync();
          onPublish();
        }}
        style={styles.tab}
      >
        <Icon icon={Plus} size={26} />
      </Tap>
      {items.slice(2)}
    </Glass>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: GUTTER,
    right: GUTTER,
    height: 64,
    flexDirection: 'row',
    padding: 5,
    borderRadius: radius.bar,
  },
  tab: { flex: 1, height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 27 },
  ring: { padding: 2, borderWidth: 2, borderRadius: 18 },
  avatar: { width: 28, height: 28, borderRadius: 14 },
  dot: {
    position: 'absolute',
    top: 12,
    left: '50%',
    marginLeft: 7,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
});
