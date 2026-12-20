import * as Haptics from 'expo-haptics';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GUTTER } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { Check } from './icons';

interface SuccessProps {
  title: string;
  body: string;
  /** Boutons. */
  children: ReactNode;
}

/** Page de fin d'un parcours : coche, titre, suite possible. */
export function Success({ title, body, children }: SuccessProps) {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);
  return (
    <View style={[styles.screen, { backgroundColor: colors.background, paddingTop: top }]}>
      <View style={styles.main} accessibilityLiveRegion="polite">
        <Icon icon={Check} size={48} color="success" />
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
});
