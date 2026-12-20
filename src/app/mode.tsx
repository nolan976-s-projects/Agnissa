import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Photo } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { ChevronRight } from '@/components/icons';
import { LegalWarning } from '@/components/legal-warning';
import { Screen } from '@/components/screen';
import { Tap } from '@/components/tap';
import type { Mode } from '@/domain/types';
import { useSession } from '@/state/session';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

interface ModeCardProps {
  mode: Mode;
  title: string;
  subtitle: string;
  photo: string;
}

function ModeCard({ mode, title, subtitle, photo }: ModeCardProps) {
  const { colors } = useTheme();
  const setMode = useSession((s) => s.setMode);
  return (
    <Tap
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={() => {
        setMode(mode);
        router.push('/sign-in');
      }}
      style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}
    >
      <Photo photo={photo} contentPosition="top" style={styles.photo} />
      <View style={styles.row}>
        <View style={styles.texts}>
          <AppText variant="h2" accessibilityRole="text">
            {title}
          </AppText>
          <AppText variant="secondary" color="secondary">
            {subtitle}
          </AppText>
        </View>
        <Icon icon={ChevronRight} color="primary" />
      </View>
    </Tap>
  );
}

export default function ChooseMode() {
  return (
    <Screen contentStyle={styles.content}>
      <AppText variant="h1">Que voulez-vous faire ?</AppText>
      <ModeCard
        mode="jobber"
        title="Je propose mes services"
        subtitle="Mode jobber, pour trouver du travail"
        photo="nassim-large"
      />
      <LegalWarning />
      <ModeCard
        mode="prestataire"
        title="Je cherche quelqu'un"
        subtitle="Mode prestataire, pour se faire aider"
        photo="living-room"
      />
      <AppText variant="secondary" color="secondary" center>
        Vous pourrez changer quand vous voulez, depuis l&apos;accueil.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingTop: 4 },
  card: {
    flex: 1,
    minHeight: 190,
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: radius.card,
  },
  photo: { flex: 1, minHeight: 100 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  texts: { flex: 1, gap: 2 },
});
