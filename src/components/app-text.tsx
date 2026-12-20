import { Children } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';

import { tidy } from '@/domain/format';
import type { ColorName } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const variants = {
  /** Grand montant d'un récapitulatif. */
  amount: { fontSize: 40, lineHeight: 48, fontWeight: '700', letterSpacing: -1.4 },
  h1: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.7 },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.3 },
  strong: { fontSize: 17, lineHeight: 23, fontWeight: '600' },
  body: { fontSize: 17, lineHeight: 25 },
  text: { fontSize: 16, lineHeight: 23 },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  secondary: { fontSize: 15, lineHeight: 20 },
  small: { fontSize: 14, lineHeight: 20 },
  tiny: { fontSize: 13, lineHeight: 18 },
} satisfies Record<string, TextStyle>;

export interface AppTextProps extends TextProps {
  variant?: keyof typeof variants;
  color?: ColorName;
  center?: boolean;
}

/** Tous les textes de l'app. Les chiffres ont une largeur fixe pour que les montants ne bougent pas. */
export function AppText({
  variant = 'text',
  color = 'text',
  center,
  style,
  children,
  ...props
}: AppTextProps) {
  const { colors } = useTheme();
  const heading = variant === 'h1' || variant === 'h2';
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      // Les grands titres grossissent moins : ils sont déjà lisibles.
      maxFontSizeMultiplier={heading || variant === 'amount' ? 1.4 : 2}
      {...props}
      style={[
        variants[variant],
        { color: colors[color], fontVariant: ['tabular-nums'] },
        center && { textAlign: 'center' },
        style,
      ]}
    >
      {Children.map(children, (child) => (typeof child === 'string' ? tidy(child) : child))}
    </Text>
  );
}
