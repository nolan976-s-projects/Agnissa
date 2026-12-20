import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { duration, GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';

const useToast = create<{ message: string; id: number }>()(() => ({ message: '', id: 0 }));

/** Message court en bas de l'écran. */
export const toast = (message: string) => useToast.setState((s) => ({ message, id: s.id + 1 }));

export function ToastHost() {
  const { message, id } = useToast();
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  useEffect(() => {
    if (!message) return;
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
    const timer = setTimeout(() => useToast.setState({ message: '' }), 2200 + message.length * 20);
    return () => clearTimeout(timer);
  }, [message, id]);
  if (!message) return null;
  return (
    <Animated.View
      key={id}
      entering={FadeIn.duration(duration.fade)}
      exiting={FadeOut.duration(duration.fade)}
      accessibilityLiveRegion="polite"
      style={[styles.toast, { bottom: bottom + 100, backgroundColor: colors.text }]}
    >
      <AppText center color="background" style={styles.text}>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: GUTTER,
    right: GUTTER,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: radius.control,
    pointerEvents: 'none',
  },
  text: { fontWeight: '500' },
});
