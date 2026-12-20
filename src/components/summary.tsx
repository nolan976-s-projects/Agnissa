import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { ImageRef } from '@/domain/types';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Photo } from './avatar';
import { Icon, type IconProps } from './icon';

/** Encadré « quand, quoi, où » avec la photo de l'annonce à droite. */
export function WorkCard({
  when,
  title,
  place,
  photo,
}: {
  when: string;
  title: string;
  place: string;
  photo?: ImageRef;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.fill }]}>
      <View style={styles.flex}>
        <AppText variant="strong">{when}</AppText>
        <AppText variant="secondary" color="secondary">
          {title}
        </AppText>
        <AppText variant="secondary" color="secondary">
          {place}
        </AppText>
      </View>
      {photo && <Photo photo={photo} style={styles.photo} />}
    </View>
  );
}

/** Lignes « libellé, montant », avec un total facultatif. */
export function Lines({
  lines,
  total,
}: {
  lines: { label: string; value: string }[];
  total?: { label: string; value: string; big?: boolean };
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.lines}>
      {lines.map(({ label, value }) => (
        <View key={label} style={styles.line}>
          <AppText color="secondary" style={styles.flex}>
            {label}
          </AppText>
          <AppText style={styles.value}>{value}</AppText>
        </View>
      ))}
      {total && (
        <View style={[styles.line, styles.total, { borderTopColor: colors.line }]}>
          <AppText variant="strong" style={styles.flex}>
            {total.label}
          </AppText>
          <AppText variant={total.big ? 'amount' : 'h1'} accessibilityRole="text">
            {total.value}
          </AppText>
        </View>
      )}
    </View>
  );
}

/** Icône, titre et explication : garanties, adresse, horaires. */
export function Info({
  icon,
  title,
  children,
}: {
  icon: IconProps['icon'];
  title: string;
  children?: ReactNode;
}) {
  return (
    <View style={styles.info}>
      <Icon icon={icon} size={22} color="primary" />
      <View style={styles.flex}>
        <AppText variant="strong">{title}</AppText>
        {children !== undefined && (
          <AppText variant="secondary" color="secondary">
            {children}
          </AppText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.card,
  },
  photo: { width: 72, height: 72, borderRadius: radius.control },
  lines: { gap: 10 },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  value: { fontWeight: '600', textAlign: 'right' },
  total: { paddingTop: 12, borderTopWidth: 1 },
  info: { flexDirection: 'row', gap: 12 },
});
