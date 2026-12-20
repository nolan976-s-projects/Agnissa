import { ActivityIndicator, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { radius, type ColorName } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon, type IconProps } from './icon';
import { Tap } from './tap';

const variants = {
  primary: { background: 'primary', text: 'onPrimary' },
  secondary: { background: 'fill', text: 'primary' },
  danger: { background: 'danger', text: 'onAccent' },
} satisfies Record<string, { background: ColorName; text: ColorName }>;

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: keyof typeof variants;
  /** Bouton gris. Son titre dit alors ce qui manque. */
  disabled?: boolean;
  loading?: boolean;
  icon?: IconProps['icon'];
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  small,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const look = disabled ? ({ background: 'soft', text: 'secondary' } as const) : variants[variant];
  return (
    <Tap
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={title}
      accessibilityState={{ disabled, busy: loading }}
      style={[
        styles.button,
        small && styles.small,
        { backgroundColor: colors[look.background] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[look.text]} />
      ) : (
        <>
          {icon && <Icon icon={icon} size={small ? 18 : 20} color={look.text} />}
          <AppText
            variant={small ? 'label' : 'strong'}
            color={look.text}
            center
            style={styles.title}
            maxFontSizeMultiplier={1.5}
          >
            {title}
          </AppText>
        </>
      )}
    </Tap>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  small: { minHeight: 44, paddingVertical: 4 },
  title: { flexShrink: 1 },
});
