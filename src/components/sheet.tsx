import { useEffect, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { duration, GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';
import { X } from './icons';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Panneau du bas. Se ferme avec la croix, en touchant le voile ou en le glissant vers le bas. */
export function Sheet({ open, onClose, title, children, footer }: SheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Le panneau reste monté pendant sa sortie.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const offset = useSharedValue(height);
  const shown = useSharedValue(0);

  useEffect(() => {
    if (!mounted) return;
    if (open) {
      const timing = { duration: duration.sheet, easing: Easing.bezier(0.2, 0.8, 0.2, 1) };
      offset.set(withTiming(0, timing));
      shown.set(withTiming(1, timing));
      return;
    }
    shown.set(withTiming(0, { duration: duration.fade }));
    offset.set(
      withTiming(height, { duration: duration.sheet, easing: Easing.in(Easing.quad) }, (done) => {
        if (done) scheduleOnRN(setMounted, false);
      }),
    );
  }, [open, mounted, height, offset, shown]);

  const drag = Gesture.Pan()
    .activeOffsetY(8)
    .onUpdate((event) => {
      offset.set(Math.max(0, event.translationY));
    })
    .onEnd((event) => {
      if (event.translationY > 120 || event.velocityY > 800) scheduleOnRN(onClose);
      else offset.set(withSpring(0, { duration: 300, dampingRatio: 1 }));
    });

  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));
  const veil = useAnimatedStyle(() => ({ opacity: shown.get() }));

  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.root}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }, veil]}
        />
        <KeyboardAvoidingView behavior="padding" style={styles.root}>
          <Pressable style={styles.root} accessibilityLabel="Fermer" onPress={onClose} />
          <Animated.View
            accessibilityViewIsModal
            style={[
              styles.panel,
              {
                backgroundColor: colors.surface,
                maxHeight: height - insets.top - 24,
                paddingBottom: Math.max(insets.bottom, 12) + 8,
              },
              panel,
            ]}
          >
            <GestureDetector gesture={drag}>
              <View style={styles.head}>
                <AppText variant="h2" style={styles.title}>
                  {title}
                </AppText>
                <IconButton icon={X} label="Fermer" onPress={onClose} style={styles.close} />
              </View>
            </GestureDetector>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={styles.scroll}
              contentContainerStyle={styles.content}
            >
              {children}
            </ScrollView>
            {footer && <View style={styles.footer}>{footer}</View>}
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  panel: {
    paddingTop: 12,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: GUTTER },
  title: { flex: 1 },
  close: { marginRight: -10 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: 16, paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 12 },
  footer: { gap: 10, paddingHorizontal: GUTTER, paddingTop: 8 },
});
