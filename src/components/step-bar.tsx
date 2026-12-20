import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { duration } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Avancement d'un parcours en plusieurs étapes, sous l'en-tête. */
export function StepBar({ step, count }: { step: number; count: number }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Étape"
      accessibilityValue={{ min: 1, max: count, now: step }}
      style={[styles.track, { backgroundColor: colors.soft }]}
    >
      <Animated.View
        style={[
          styles.bar,
          {
            width: `${(step / count) * 100}%`,
            backgroundColor: colors.primary,
            transitionProperty: 'width',
            transitionDuration: duration.screen,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, marginHorizontal: 20, borderRadius: 2, overflow: 'hidden' },
  bar: { height: 4, borderRadius: 2 },
});
