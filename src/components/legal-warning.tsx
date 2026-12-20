import { StyleSheet, View } from 'react-native';

import { CONTACT_BAN, LEGAL_WARNING_BODY, LEGAL_WARNING_TITLE } from '@/domain/legal';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { TriangleAlert } from './icons';

/** Avertissement légal en rouge : statut professionnel obligatoire. */
export function LegalWarning() {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Attention. ${LEGAL_WARNING_TITLE} ${LEGAL_WARNING_BODY}`}
      style={[
        styles.box,
        { backgroundColor: colors.dangerSoft, borderColor: colors.dangerText, borderWidth: 1 },
      ]}
    >
      <Icon icon={TriangleAlert} size={20} color="dangerText" />
      <View style={styles.texts}>
        <AppText variant="label" color="dangerText">
          {LEGAL_WARNING_TITLE}
        </AppText>
        <AppText variant="tiny" color="dangerText">
          {LEGAL_WARNING_BODY}
        </AppText>
      </View>
    </View>
  );
}

/** Rappel : pas de coordonnées ni de paiement en dehors d'Agnissa. */
export function ContactBan() {
  const { colors } = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: colors.fill }]}>
      <Icon icon={TriangleAlert} size={16} color="dangerText" />
      <AppText variant="tiny" style={styles.texts}>
        {CONTACT_BAN}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.control,
  },
  texts: { flex: 1, gap: 4 },
});
