import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { Row } from '@/components/row';
import { TAB_BAR_SPACE, TabHeader } from '@/components/screen';
import { Segments } from '@/components/segments';
import { ListStates } from '@/components/states';
import { validationTimeLeft } from '@/domain/booking';
import { totalToPay } from '@/domain/fees';
import { formatDate, formatMoney, formatTimeLeft, formatWhen, plural } from '@/domain/format';
import { useList } from '@/hooks/use-list';
import { useNow } from '@/hooks/use-now';
import { services, type MyListingView } from '@/services';
import { GUTTER } from '@/theme/tokens';

const isFinished = ({ listing, booking }: MyListingView) =>
  listing.status === 'closed' || booking?.status === 'cancelled';

function ListingLine({ item, now, first }: { item: MyListingView; now: Date; first: boolean }) {
  const { listing, booking, applicants } = item;
  const photo = listing.photos[0] ?? '';
  const when = formatWhen(listing.startsAt, now);
  const id = listing.id;
  if (!booking) {
    return (
      <Row
        first={first}
        photo={photo}
        title={listing.title}
        subtitle={when}
        note={applicants.length ? plural(applicants.length, 'candidat') : 'Pas encore de candidat'}
        onPress={() => router.push({ pathname: '/prestataire/candidates/[id]', params: { id } })}
      />
    );
  }
  const params = { id: booking.id };
  switch (booking.status) {
    case 'done':
      return (
        <Row
          first={first}
          photo={photo}
          title={listing.title}
          subtitle={`${booking.jobber.name} a terminé`}
          note={`À valider, il reste ${formatTimeLeft(validationTimeLeft(booking, now))}`}
          onPress={() => router.push({ pathname: '/prestataire/validate/[id]', params })}
        />
      );
    case 'released':
    case 'cancelled':
      return (
        <Row
          first={first}
          photo={photo}
          title={listing.title}
          subtitle={`${booking.jobber.name}, ${formatDate(listing.startsAt)}`}
          value={
            booking.status === 'cancelled' ? 'Annulée' : formatMoney(totalToPay(booking.price))
          }
          onPress={() => router.push({ pathname: '/prestataire/recap/[id]', params })}
        />
      );
    default:
      return (
        <Row
          first={first}
          photo={photo}
          title={listing.title}
          subtitle={`${when}, ${booking.jobber.name}`}
          note={booking.status === 'disputed' ? 'Problème signalé, argent gardé' : 'Payé, à venir'}
          noteColor={booking.status === 'disputed' ? 'dangerText' : 'primary'}
          onPress={() => router.push({ pathname: '/prestataire/booking/[id]', params })}
        />
      );
  }
}

function MyListings() {
  const [tab, setTab] = useState<'current' | 'finished'>('current');
  const now = useNow();
  const query = useList('myListings', [], services.listings.mine);
  const shown = query.items.filter((item) => isFinished(item) === (tab === 'finished'));
  return (
    <>
      <View style={styles.tabs}>
        <Segments
          label="Mes annonces"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'current', label: 'En cours' },
            { value: 'finished', label: 'Terminées' },
          ]}
        />
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        <ListStates
          query={{ ...query, items: shown }}
          errorTitle="Impossible d'afficher vos annonces"
          offlineText="Voici vos annonces de la dernière visite."
          empty={{
            title: tab === 'finished' ? "Pas encore d'annonce terminée" : "Pas encore d'annonce",
            body: 'Dites ce dont vous avez besoin. Les candidats vous proposent leur prix.',
            actions: [
              {
                title: 'Publier une annonce',
                onPress: () => router.push('/prestataire/publish'),
              },
            ],
          }}
        >
          {(items) => (
            <View style={styles.gutter}>
              {items.map((item, i) => (
                <ListingLine key={item.listing.id} item={item} now={now} first={i === 0} />
              ))}
            </View>
          )}
        </ListStates>
      </ScrollView>
    </>
  );
}

export default function ListingsTab() {
  return (
    <View style={styles.flex}>
      <TabHeader title="Mes annonces" />
      <AccountGate>
        <MyListings />
      </AccountGate>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabs: { paddingHorizontal: GUTTER, paddingTop: 4 },
  list: { paddingTop: 10, paddingBottom: TAB_BAR_SPACE },
  gutter: { paddingHorizontal: GUTTER },
});
