import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Photo } from '@/components/avatar';
import { Button } from '@/components/button';
import { Sheet } from '@/components/sheet';
import { Tap } from '@/components/tap';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export default function Welcome() {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const [about, setAbout] = useState(false);
  return (
    <View style={[styles.screen, { paddingTop: top + 12, backgroundColor: colors.background }]}>
      <View style={styles.photos}>
        <Photo photo="faiza-large" contentPosition="top" style={styles.photo} />
        <View style={styles.column}>
          <Photo photo="garden" style={styles.photo} />
          <Photo photo="nassim-large" contentPosition="top" style={styles.photo} />
        </View>
      </View>
      <View style={styles.texts}>
        <AppText variant="amount" color="primary" accessibilityRole="header">
          Agnissa
        </AppText>
        <AppText style={styles.pitch}>
          Trouvez quelqu&apos;un pour vous aider chez vous, ou proposez vos services, partout à
          Mayotte.
        </AppText>
      </View>
      <View style={{ gap: 6, paddingTop: 20, paddingBottom: Math.max(bottom, 12) }}>
        <Button title="Commencer" onPress={() => router.push('/mode')} />
        <Tap onPress={() => setAbout(true)} style={styles.about}>
          <AppText variant="label" color="primary">
            À propos
          </AppText>
        </Tap>
      </View>
      <Sheet open={about} onClose={() => setAbout(false)} title="À propos">
        <AppText>
          Agnissa met en relation les personnes de Mayotte qui ont besoin d&apos;un service à la
          maison et celles qui savent le faire.
        </AppText>
        <AppText>
          Le paiement passe par l&apos;application. L&apos;argent est gardé, puis versé quand le
          travail est validé.
        </AppText>
        <AppText>
          Les frais sont de 10{'\u00a0'}% pour le prestataire et 5{'\u00a0'}% pour le jobber,
          toujours affichés avant de vous engager.
        </AppText>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: GUTTER },
  photos: { flex: 1, flexDirection: 'row', gap: 10 },
  column: { flex: 1, gap: 10 },
  photo: { flex: 1, borderRadius: radius.card },
  texts: { gap: 8, paddingTop: 24 },
  pitch: { fontSize: 20, lineHeight: 28 },
  about: { alignItems: 'center', justifyContent: 'center' },
});
