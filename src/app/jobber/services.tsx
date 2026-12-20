import { router } from 'expo-router';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { IconButton } from '@/components/icon-button';
import { Plus } from '@/components/icons';
import { Screen } from '@/components/screen';
import { ListStates } from '@/components/states';
import { Tap } from '@/components/tap';
import { formatPrice } from '@/domain/format';
import type { Service } from '@/domain/types';
import { useAction } from '@/hooks/use-action';
import { useList } from '@/hooks/use-list';
import { services } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const add = () => router.push('/jobber/service');

function ServiceCard({ service }: { service: Service }) {
  const { colors } = useTheme();
  const toggle = useAction((online: boolean) => services.offers.setOnline(service.id, online), {
    untilFresh: true,
  });
  const online = toggle.isPending ? toggle.variables : service.online;
  return (
    <View style={[styles.card, { backgroundColor: colors.fill }]}>
      <View style={styles.top}>
        <View style={styles.flex}>
          <AppText variant="strong">{service.title}</AppText>
          {service.description !== '' && (
            <AppText variant="secondary" color="secondary">
              {service.description}
            </AppText>
          )}
        </View>
        <AppText variant="h2" accessibilityRole="text">
          {formatPrice(service.price, service.pricing)}
        </AppText>
      </View>
      <View style={[styles.bottom, { borderTopColor: colors.line }]}>
        <Switch
          accessibilityLabel={`En ligne : ${service.title}`}
          value={online}
          onValueChange={toggle.mutate}
          trackColor={{ true: colors.accent, false: colors.disabled }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={colors.disabled}
        />
        <AppText variant="label" color={online ? 'primary' : 'secondary'} style={styles.flex}>
          {online ? 'En ligne' : 'En pause'}
        </AppText>
        <Tap
          accessibilityLabel={`Modifier : ${service.title}`}
          onPress={() => router.push({ pathname: '/jobber/service', params: { id: service.id } })}
          style={styles.edit}
        >
          <AppText variant="label" color="primary">
            Modifier
          </AppText>
        </Tap>
      </View>
    </View>
  );
}

export default function MyServices() {
  const query = useList('offers', [], services.offers.mine);
  return (
    <Screen
      title="Mes annonces"
      right={
        <IconButton icon={Plus} size={26} color="primary" label="Nouvelle annonce" onPress={add} />
      }
    >
      <View style={styles.bleed}>
        <ListStates
          query={query}
          errorTitle="Impossible d'afficher vos annonces"
          offlineText="Voici vos annonces de la dernière visite."
          empty={{
            title: "Pas encore d'annonce",
            body: 'Présentez un service et votre tarif. Vous pouvez publier plusieurs annonces.',
            actions: [{ title: 'Publier une annonce', onPress: add }],
          }}
        >
          {(items) => (
            <View style={styles.list}>
              {items.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
              <Button variant="secondary" icon={Plus} title="Nouvelle annonce" onPress={add} />
            </View>
          )}
        </ListStates>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  bleed: { marginHorizontal: -20 },
  list: { gap: 12, paddingHorizontal: 20 },
  card: { paddingTop: 16, paddingHorizontal: 16, paddingBottom: 4, borderRadius: radius.card },
  top: { flexDirection: 'row', gap: 12 },
  bottom: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    borderTopWidth: 1,
  },
  edit: { justifyContent: 'center', paddingLeft: 12 },
});
