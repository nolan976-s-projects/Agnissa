import { BlurView } from 'expo-blur';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from '@/theme/use-theme';

function useReducedTransparency() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setReduced);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      setReduced,
    );
    return () => subscription.remove();
  }, []);
  return reduced;
}

/**
 * Surface « verre ». Opaque sur Android, où le flou coûte cher, et quand l'utilisateur a réduit
 * la transparence.
 */
export function Glass({ style, children, ...props }: ViewProps) {
  const { colors, dark } = useTheme();
  const opaque = useReducedTransparency() || Platform.OS === 'android';
  const { borderRadius } = StyleSheet.flatten(style) ?? {};
  return (
    <View
      {...props}
      style={[
        style,
        {
          backgroundColor: opaque ? colors.glassOpaque : 'transparent',
          boxShadow: dark ? '0 8px 24px rgba(0,0,0,0.45)' : '0 8px 24px rgba(13,29,51,0.16)',
        },
      ]}
    >
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.layer,
          { borderRadius, borderColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(13,29,51,0.12)' },
        ]}
      >
        {!opaque && (
          <BlurView
            intensity={40}
            tint={dark ? 'dark' : 'light'}
            style={[StyleSheet.absoluteFill, { backgroundColor: colors.glass }]}
          />
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, pointerEvents: 'none' },
});
