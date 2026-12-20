import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BookingHead, BookingPlace } from '@/components/booking-parts';
import { Button } from '@/components/button';
import { MessageCircle } from '@/components/icons';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { PageStates } from '@/components/states';
import { Timeline } from '@/components/timeline';
import { toast } from '@/components/toast';
import { canCancelForFree, freeCancellationUntil } from '@/domain/booking';
import { totalToPay } from '@/domain/fees';
import { formatMoney, formatWhen, formatWhenInline } from '@/domain/format';
import type { BookingStatus } from '@/domain/types';
import { useAction } from '@/hooks/use-action';
import { useNow } from '@/hooks/use-now';
import { services } from '@/services';

const doneSteps: Record<BookingStatus, number> = {
  paid: 2,
  done: 3,
  disputed: 3,
  validated: 4,
  released: 4,
  cancelled: 2,
};

export default function PrestataireBooking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['booking', id], queryFn: () => services.bookings.get(id) });
  const [cancelling, setCancelling] = useState(false);
  const now = useNow();
  const cancel = useAction(services.bookings.cancel, {
    onSuccess: () => {
      setCancelling(false);
      toast('Prestation annulée. Vous êtes remboursé en totalité.');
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
  const { listing, jobber, status } = booking;
  const total = formatMoney(totalToPay(booking.price));
  const params = { id };
  const write = (
    <Button
      variant={status === 'done' ? 'secondary' : 'primary'}
      icon={MessageCircle}
      title={`Écrire à ${jobber.name}`}
      onPress={() => router.push({ pathname: '/conversation/[id]', params })}
    />
  );
  return (
    <Screen
      title="Prestation"
      footer={
        <>
          {status === 'done' && (
            <Button
              title="Valider le travail"
              onPress={() => router.push({ pathname: '/prestataire/validate/[id]', params })}
            />
          )}
          {write}
        </>
      }
    >
      <BookingHead
        listing={listing}
        money={status === 'cancelled' ? `${total} remboursés` : `Vous avez payé ${total}`}
      />
      {status === 'cancelled' ? (
        <AppText>Vous avez annulé cette prestation. Vous êtes remboursé en totalité.</AppText>
      ) : (
        <Timeline
          done={doneSteps[status]}
          steps={[
            { name: 'Jobber choisi' },
            { name: 'Paiement gardé', detail: `Versé à ${jobber.name} quand vous validez` },
            { name: 'Travail', detail: formatWhen(listing.startsAt, now) },
            {
              name: 'Validation',
              detail:
                status === 'disputed'
                  ? 'Problème signalé. Votre argent reste gardé.'
                  : status === 'released'
                    ? `${jobber.name} a reçu l'argent`
                    : status === 'done'
                      ? 'À vous de valider le travail'
                      : 'Vous aurez 48\u00a0h pour valider',
            },
          ]}
        />
      )}
      <View>
        <BookingPlace listing={listing} />
        <Row
          person={jobber}
          title={jobber.name}
          subtitle="Voir le profil"
          onPress={() => router.push({ pathname: '/person/[id]', params: { id: jobber.id } })}
        />
        {status === 'paid' &&
          (canCancelForFree(listing.startsAt, now) ? (
            <Row
              title="Annuler la prestation"
              subtitle={`Gratuit jusqu'à ${formatWhenInline(freeCancellationUntil(listing.startsAt), now)}`}
              titleColor="dangerText"
              onPress={() => setCancelling(true)}
            />
          ) : (
            // TODO(décision): que se passe-t-il pour une annulation à moins de 24 h ?
            <Row
              title="Annulation gratuite terminée"
              subtitle={`Le travail commence dans moins de 24\u00a0h. Écrivez à ${jobber.name} en cas d'imprévu.`}
            />
          ))}
      </View>
      <Sheet
        open={cancelling}
        onClose={() => setCancelling(false)}
        title="Annuler la prestation ?"
        footer={
          <>
            <Button
              variant="danger"
              title="Oui, annuler"
              loading={cancel.isPending}
              onPress={() => cancel.mutate(id)}
            />
            <Button variant="secondary" title="Non" onPress={() => setCancelling(false)} />
          </>
        }
      >
        <AppText>
          {jobber.name} sera prévenu. Vous serez remboursé de {total}.
        </AppText>
      </Sheet>
    </Screen>
  );
}
