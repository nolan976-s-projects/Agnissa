import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import type { ImageRef } from '@/domain/types';
import { duration } from '@/theme/tokens';

import { Photo } from './avatar';

interface Origin {
  photo: ImageRef;
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

let origin: Origin | null = null;

/**
 * Mémorise la place d'une photo touchée, puis ouvre la page. `PhotoHero` la fait ensuite grandir
 * depuis cette place.
 */
export function usePhotoOrigin(photo: ImageRef | null | undefined, radius = 0) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const open = (navigate: () => void) => {
    if (!photo || !ref.current) return navigate();
    ref.current.measureInWindow((x, y, width, height) => {
      origin = width ? { photo, x, y, width, height, radius } : null;
      navigate();
    });
  };
  return { ref, open };
}

interface PhotoHeroProps {
  photo: ImageRef;
  height: number;
  label: string;
  children?: ReactNode;
  /** Le contenu posé dessus attend la fin de l'animation, au lieu d'apparaître en fondu. */
  after?: boolean;
}

/** Grande photo en haut d'une page de détail. Doit être placée tout en haut de l'écran. */
export function PhotoHero({ photo, height, label, children, after }: PhotoHeroProps) {
  const { width } = useWindowDimensions();
  const [from] = useState(() => (origin?.photo === photo ? origin : null));
  const progress = useSharedValue(from ? 0 : 1);
  useEffect(() => {
    origin = null;
    progress.set(
      withTiming(1, { duration: duration.expand, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }),
    );
  }, [progress]);
  const frame = useAnimatedStyle(() => {
    const p = progress.get();
    const between = (start: number, end: number) => interpolate(p, [0, 1], [start, end]);
    if (!from) return { left: 0, top: 0, width, height };
    return {
      left: between(from.x, 0),
      top: between(from.y, 0),
      width: between(from.width, width),
      height: between(from.height, height),
      borderRadius: between(from.radius, 0),
    };
  });
  const overlay = useAnimatedStyle(() => ({
    opacity: after && progress.get() < 1 ? 0 : progress.get(),
  }));
  return (
    <View style={[styles.hero, { height }]}>
      <Animated.View style={[styles.frame, frame]}>
        <Photo photo={photo} label={label} transition={0} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, styles.children, overlay]}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { zIndex: 1 },
  frame: { position: 'absolute', overflow: 'hidden' },
  children: { pointerEvents: 'box-none' },
});
