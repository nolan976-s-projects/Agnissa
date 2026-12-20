import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { PersonSummary } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';

export type PersonBadge = 'Entreprise' | 'Pro' | 'Non vérifié' | 'Nouveau' | 'Vérifié';

/** Le statut le plus utile à connaître. Une identité non vérifiée passe avant tout le reste. */
export function badgeOf(
  person: Pick<PersonSummary, 'isCompany' | 'isPro' | 'identity' | 'rating'>,
): PersonBadge {
  if (person.isCompany) return 'Entreprise';
  if (person.identity !== 'verified') return 'Non vérifié';
  if (person.isPro) return 'Pro';
  return person.rating.count === 0 ? 'Nouveau' : 'Vérifié';
}

interface BadgeProps {
  label: string;
  /** Sur un fond coloré, le badge devient blanc. */
  onAccent?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, onAccent, style }: BadgeProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.badge, { backgroundColor: onAccent ? colors.onAccent : colors.soft }, style]}
    >
      <AppText
        variant="tiny"
        maxFontSizeMultiplier={1.4}
        style={[styles.text, { color: onAccent ? colors.accentStrong : colors.primary }]}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    minHeight: 24,
    justifyContent: 'center',
    paddingHorizontal: 9,
    borderRadius: radius.small,
  },
  text: { fontWeight: '600' },
});
