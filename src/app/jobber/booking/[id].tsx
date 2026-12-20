import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BookingHead, BookingPlace } from '@/components/booking-parts';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { MessageCircle } from '@/components/icons';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { PageStates } from '@/components/states';
import { Timeline } from '@/components/timeline';
import { netForJobber } from '@/domain/fees';
import { formatMoney, formatWhen, ofName } from '@/domain/format';
import type { BookingStatus } from '@/domain/types';
import { useAction } from '@/hooks/use-action';
import { services } from '@/services';

const doneSteps: Record<BookingStatus, number> = {
  paid: 2,
  done: 3,
  disputed: 3,
  validated: 4,
  released: 4,
  cancelled: 2,
};

export default function JobberBooking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['booking', id], queryFn: () => services.bookings.get(id) });
  const [confirming, setConfirming] = useState(false);
  const finish = useAction(services.bookings.markDone, {
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setConfirming(false);
    },
  });
  const booking = query.data;
  if (!booking) {
    return (
      <Screen title="Prestation">
        <PageStates query={query} errorTitle="Impossible d'afficher la prestation" />
      </Screen>
    );
  }
  const { listing, prestataire, status } = booking;
  const { name } = prestataire;
  const net = formatMoney(netForJobber(booking.price));
  const validation: Record<BookingStatus, string | undefined> = {
    paid: undefined,
    done: `En attente de la réponse ${ofName(name)}`,
    disputed: `${name} a signalé un problème. L'argent reste gardé.`,
    validated: 'Travail validé',
    released: `${net} versés dans votre portefeuille`,
    cancelled: undefined,
  };
  const footer =
    status === 'paid' ? (
      <Button title="Travail terminé" onPress={() => setConfirming(true)} />
    ) : status === 'done' ? (
      <AppText center accessibilityLiveRegion="polite">
        {name} a 48{'\u00a0'}h pour valider. Sans réponse, la validation est automatique.
      </AppText>
    ) : status === 'released' && !booking.myReview ? (
      <Button
        title="Laisser un avis"
        onPress={() => router.push({ pathname: '/review/[id]', params: { id } })}
      />
    ) : undefined;
  return (
    <Screen title="Prestation" footer={footer}>
      <BookingHead
        listing={listing}
        money={
          status === 'cancelled'
            ? 'Prestation annulée'
            : status === 'released'
              ? `Vous avez reçu ${net}`
              : `Vous recevrez ${net}`
        }
      />
      {status === 'cancelled' ? (
        <AppText>
          {name} a annulé cette prestation. Vous n'avez rien à faire et rien n'est versé.
        </AppText>
      ) : (
        <Timeline
          done={doneSteps[status]}
          steps={[
            { name: 'Candidature acceptée' },
            {
              name: 'Paiement gardé',
              detail: `${name} a payé, votre argent est en sécurité`,
            },
            { name: 'Travail', detail: formatWhen(listing.startsAt) },
            { name: 'Validation', detail: validation[status] },
          ]}
        />
      )}
      <View>
        <BookingPlace listing={listing} directions />
        <Row
          person={prestataire}
          title={name}
          subtitle="Écrire ou appeler"
          right={<Icon icon={MessageCircle} color="primary" />}
          onPress={() => router.push({ pathname: '/conversation/[id]', params: { id } })}
        />
        {status === 'paid' && (
          // TODO(décision): annulation par le jobber. Aucune règle : on invite à prévenir.
          <Row title="Un imprévu ?" subtitle={`Prévenez ${name} par message dès que possible.`} />
        )}
      </View>
      <Sheet
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Le travail est terminé ?"
        footer={
          <>
            <Button
              title="Oui, terminé"
              loading={finish.isPending}
              onPress={() => finish.mutate(id)}
            />
            <Button variant="secondary" title="Pas encore" onPress={() => setConfirming(false)} />
          </>
        }
      >
        <AppText color="secondary">
          {name} sera prévenu et pourra valider. Vous recevrez alors {net}.
        </AppText>
      </Sheet>
    </Screen>
  );
}
