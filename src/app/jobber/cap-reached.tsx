import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { activityLines } from '@/components/activity-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { TriangleAlert } from '@/components/icons';
import { goBack, Screen } from '@/components/screen';
import { Lines } from '@/components/summary';
import { useWallet } from '@/hooks/use-limit';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export default function CapReached() {
  const { colors } = useTheme();
  const wallet = useWallet();
  return (
    <Screen
      title="Activité de particulier"
      contentStyle={styles.content}
      footer={
        <>
          <Button
            title="Passer en professionnel"
            onPress={() => router.push('/jobber/become-pro')}
          />
          <Button variant="secondary" title="Plus tard" onPress={goBack} />
        </>
      }
    >
      <Icon icon={TriangleAlert} size={40} color="dangerText" />
      <AppText variant="h1">Plafond atteint</AppText>
      <AppText variant="body">
        Comme particulier, vous avez atteint la limite fixée par Agnissa. Pour candidater ou publier
        une annonce de service, passez en professionnel.
      </AppText>
      {wallet && (
        <View style={[styles.box, { backgroundColor: colors.fill }]}>
          <Lines lines={activityLines(wallet.activity)} />
        </View>
      )}
      <AppText color="secondary">
        Vos prestations déjà prévues continuent, et votre argent reste disponible.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', gap: 16 },
  box: { padding: 16, borderRadius: radius.control },
});
