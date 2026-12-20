import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { formatMoney } from '@/domain/format';
import {
  limitRatio,
  limitState,
  PARTICULIER_MAX_12M_CENTS,
  PARTICULIER_MAX_JOBS_PER_MONTH,
  type Activity,
} from '@/domain/limits';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Badge } from './badge';
import { Button } from './button';
import { Lines } from './summary';

export const activityLines = ({ earned12m, jobsThisMonth }: Activity) => [
  {
    label: 'Encaissé sur 12 mois',
    value: `${formatMoney(earned12m)} / ${formatMoney(PARTICULIER_MAX_12M_CENTS)}`,
  },
  {
    label: 'Prestations ce mois-ci',
    value: `${jobsThisMonth} / ${PARTICULIER_MAX_JOBS_PER_MONTH}`,
  },
];

/** Jauge « Activité de particulier », avec une alerte à 80 % et au plafond. */
export function ActivityCard({ activity }: { activity: Activity }) {
  const { colors } = useTheme();
  const ratio = limitRatio(activity);
  const state = limitState(activity, 'none');
  return (
    <View style={[styles.card, { backgroundColor: colors.fill }]}>
      <View style={styles.head}>
        <AppText variant="strong" style={styles.flex}>
          Activité de particulier
        </AppText>
        <Badge
          label={`${Math.round(ratio * 100)}\u00a0%`}
          style={{ backgroundColor: colors.background }}
        />
      </View>
      <View style={[styles.track, { backgroundColor: colors.soft }]}>
        <View
          style={[
            styles.bar,
            {
              width: `${ratio * 100}%`,
              backgroundColor: state === 'reached' ? colors.dangerText : colors.primary,
            },
          ]}
        />
      </View>
      <Lines lines={activityLines(activity)} />
      {state !== 'ok' && (
        <>
          <AppText variant="secondary">
            {state === 'reached'
              ? 'Plafond atteint. Vous ne pouvez plus candidater ni publier de service comme particulier.'
              : 'Vous approchez du plafond fixé par Agnissa. Passez en professionnel pour continuer sans limite.'}
          </AppText>
          <Button
            title="Passer en professionnel"
            onPress={() => router.push('/jobber/become-pro')}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: 10, padding: 16, borderRadius: radius.card },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4 },
});
