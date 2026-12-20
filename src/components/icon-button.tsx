import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Glass } from './glass';
import { Icon, type IconProps } from './icon';
import { Tap } from './tap';

interface IconButtonProps extends IconProps {
  /** Lu par le lecteur d'écran : obligatoire, le bouton n'a pas de texte. */
  label: string;
  onPress: () => void;
  glass?: boolean;
  /** Point orange, ou compteur si c'est un nombre. */
  badge?: boolean | number;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  label,
  onPress,
  glass,
  badge,
  selected,
  style,
  ...icon
}: IconButtonProps) {
  return (
    <Tap
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={[glass ? styles.glass : styles.plain, style]}
    >
      {glass && <Glass style={[StyleSheet.absoluteFill, styles.round]} />}
      <Icon {...icon} />
      <CountBadge value={badge} />
    </Tap>
  );
}

export function CountBadge({ value }: { value?: boolean | number }) {
  const { colors } = useTheme();
  if (!value) return null;
  if (value === true) {
    return (
      <View style={[styles.dot, { backgroundColor: colors.dot, borderColor: colors.background }]} />
    );
  }
  return (
    <View
      style={[styles.count, { backgroundColor: colors.counter, borderColor: colors.background }]}
    >
      <AppText variant="tiny" color="onAccent" maxFontSizeMultiplier={1} style={styles.countText}>
        {value > 9 ? '9+' : value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  plain: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  glass: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  round: { borderRadius: 24 },
  dot: {
    position: 'absolute',
    top: 11,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  count: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
});
