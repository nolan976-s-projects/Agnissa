import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Photo } from '@/components/avatar';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Check, FileText, X } from '@/components/icons';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Stars } from '@/components/stars';
import { PageStates } from '@/components/states';
import { Lines } from '@/components/summary';
import { placeLabel } from '@/domain/communes';
import { prestataireFee, totalToPay } from '@/domain/fees';
import { formatDate, formatDuration, formatHour, formatMoney, pricingLabel } from '@/domain/format';
import { useAccount } from '@/hooks/use-account';
import { services } from '@/services';
import { radius } from '@/theme/tokens';

export default function Recap() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['booking', id], queryFn: () => services.bookings.get(id) });
  const company = useAccount()?.user.company;
  const [invoice, setInvoice] = useState(false);
  const booking = query.data;
  if (!booking) {
    return (
      <Screen title="Récapitulatif">
        <PageStates query={query} errorTitle="Impossible d'afficher le récapitulatif" />
      </Screen>
    );
  }
  const { listing, jobber, price, myReview } = booking;
  const cancelled = booking.status === 'cancelled';
  return (
    <Screen
      title="Récapitulatif"
      contentStyle={styles.content}
      footer={
        <Button
          title={`Refaire appel à ${jobber.name}`}
          onPress={() =>
            router.push({
              pathname: '/prestataire/publish',
              params: { invite: jobber.id, category: listing.category },
            })
          }
        />
      }
    >
      <View style={styles.head}>
        <Photo photo={listing.photos[0]} style={styles.photo} />
        <View style={styles.flex}>
          <AppText variant="h1" style={styles.title}>
            {listing.title}
          </AppText>
          <View style={styles.status}>
            <Icon
              icon={cancelled ? X : Check}
              size={18}
              color={cancelled ? 'secondary' : 'successText'}
            />
            <AppText variant="label" color={cancelled ? 'secondary' : 'successText'}>
              {cancelled ? 'Annulée et remboursée' : 'Terminé et payé'}
            </AppText>
          </View>
        </View>
      </View>
      <Row
        first
        person={jobber}
        title={jobber.name}
        subtitle="Voir le profil"
        onPress={() => router.push({ pathname: '/person/[id]', params: { id: jobber.id } })}
      />
      <View style={styles.section}>
        <AppText variant="h2">Le travail</AppText>
        <Lines
          lines={[
            {
              label: 'Date',
              value: `${formatDate(listing.startsAt)}, ${formatHour(listing.startsAt)}`,
            },
            { label: 'Durée', value: formatDuration(listing.pricing) },
            { label: 'Lieu', value: placeLabel(listing.place) },
          ]}
        />
      </View>
      <View style={styles.section}>
        <AppText variant="h2">Le paiement</AppText>
        <Lines
          lines={[
            { label: pricingLabel(listing.pricing, price), value: formatMoney(price) },
            { label: 'Frais Agnissa (10\u00a0%)', value: formatMoney(prestataireFee(price)) },
          ]}
          total={{
            label: cancelled ? 'Total remboursé' : 'Total payé',
            value: formatMoney(totalToPay(price)),
          }}
        />
        {booking.releasedAt && (
          <AppText variant="secondary" color="secondary">
            {jobber.name} a reçu l'argent le {formatDate(booking.releasedAt)}, après la validation
            du travail.
          </AppText>
        )}
        {company && !cancelled && (
          <Button
            variant="secondary"
            icon={FileText}
            title={invoice ? 'Facture téléchargée' : 'Télécharger la facture'}
            onPress={() => setInvoice(true)}
          />
        )}
      </View>
      {!cancelled && (
        <View style={styles.section}>
          <AppText variant="h2">Votre avis</AppText>
          {myReview ? (
            <>
              <Stars value={myReview.rating} size={20} />
              <AppText>{myReview.comment || 'Votre avis est publié. Merci.'}</AppText>
            </>
          ) : (
            <>
              <AppText color="secondary">Vous n'avez pas encore donné votre avis.</AppText>
              <Button
                variant="secondary"
                title="Laisser un avis"
                onPress={() => router.push({ pathname: '/review/[id]', params: { id } })}
              />
            </>
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  content: { gap: 24 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: { width: 88, height: 88, borderRadius: radius.control },
  title: { fontSize: 22, lineHeight: 28 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 4 },
  section: { gap: 12 },
});
