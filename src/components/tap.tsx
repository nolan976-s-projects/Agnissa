import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { duration } from '@/theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface TapProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

/** Élément touchable : rétrécit légèrement sous le doigt. Zone tactile de 44 px au moins. */
export function Tap({ style, onPressIn, onPressOut, ...props }: TapProps) {
  const pressed = useSharedValue(false);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(pressed.get() ? 0.98 : 1, { duration: duration.press }) }],
  }));
  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPressIn={(event) => {
        pressed.set(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        pressed.set(false);
        onPressOut?.(event);
      }}
      {...props}
      style={[{ minHeight: 44 }, style, animated]}
    />
  );
}
