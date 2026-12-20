import * as Haptics from 'expo-haptics';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ImageRef } from '@/domain/types';
import { GUTTER, type ColorName } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Avatar } from './avatar';
import { Icon, type IconProps } from './icon';
import { Check } from './icons';

interface SuccessProps {
  /** Photo de la personne concernée, au-dessus du titre. */
  person?: { name: string; avatar: ImageRef | null };
  icon?: IconProps['icon'];
  iconColor?: ColorName;
  title: string;
  body: string;
  /** Boutons. */
  children: ReactNode;
}

/** Page de fin ou d'attente d'un parcours : icône, titre, suite possible. */
export function Success({
  title,
  body,
  person,
  icon = Check,
  iconColor = 'successText',
  children,
}: SuccessProps) {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const good = iconColor === 'successText';
  useEffect(() => {
    if (good) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [good]);
  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: top }]}>
      <View style={styles.main} accessibilityLiveRegion="polite">
        {person ? (
          <View style={styles.person}>
            <Avatar person={person} size={96} />
            <View
              style={[
                styles.check,
                { backgroundColor: colors.success, borderColor: colors.background },
              ]}
            >
              <Icon icon={Check} size={18} color="onAccent" />
            </View>
          </View>
        ) : (
          <Icon icon={icon} size={48} color={iconColor} />
        )}
        <AppText variant="h1">{title}</AppText>
        <AppText variant="body" color="secondary">
          {body}
        </AppText>
      </View>
      <View style={[styles.footer, { paddingBottom: Math.max(bottom, 12) + 8 }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: GUTTER },
  main: { flex: 1, justifyContent: 'center', gap: 12 },
  footer: { gap: 10, paddingTop: 12 },
  person: { alignSelf: 'flex-start' },
  check: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 34,
    height: 34,
    borderWidth: 3,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
