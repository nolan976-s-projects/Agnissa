import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { JobberSummary } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Avatar } from './avatar';
import { Button } from './button';
import { Icon } from './icon';
import { Calendar } from './icons';
import { Tap } from './tap';

export const JOBBER_CARD_WIDTH = 220;

interface JobberCardProps {
  jobber: JobberSummary;
  /** Affiche « Proposer un job ». Sinon, la carte montre les disponibilités. */
  onHire?: () => void;
}

export function JobberCard({ jobber, onHire }: JobberCardProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.fill }]}>
      <Tap
        accessibilityLabel={`${jobber.name}, ${jobber.trade}. Voir le profil`}
        onPress={() => router.push({ pathname: '/person/[id]', params: { id: jobber.id } })}
        style={styles.head}
      >
        <Avatar person={jobber} size={52} />
        <View style={styles.texts}>
          <AppText variant="strong">{jobber.name}</AppText>
          <AppText variant="secondary" color="secondary">
            {jobber.trade}
          </AppText>
        </View>
      </Tap>
      {onHire ? (
        <Button small title="Proposer un job" onPress={onHire} />
      ) : (
        jobber.availability !== '' && (
          <View style={styles.when}>
            <Icon icon={Calendar} size={18} color="successText" />
            <AppText variant="label" color="successText" style={styles.texts}>
              {jobber.availability}
            </AppText>
          </View>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: JOBBER_CARD_WIDTH,
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
    borderRadius: radius.card,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  texts: { flex: 1, minWidth: 0 },
  when: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
