import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { TextField } from '@/components/field';
import { Calendar, CreditCard, FileText, Lock } from '@/components/icons';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { RatingLine } from '@/components/stars';
import { PageStates } from '@/components/states';
import { Success } from '@/components/success';
import { Info, Lines, WorkCard } from '@/components/summary';
import { canCancelForFree, freeCancellationUntil } from '@/domain/booking';
import { placeLabel } from '@/domain/communes';
import { jobPrice, prestataireFee, totalToPay } from '@/domain/fees';
import { formatMoney, formatWhen, formatWhenInline, pricingLabel } from '@/domain/format';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { services } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// Paiement simulé : cette carte n'existe pas, et rien n'est envoyé. Stripe la remplacera.
const DEMO_CARD = '4242 4242 4242 4242';

function CardSheet({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (end: string) => void;
}) {
  const [number, setNumber] = useState(DEMO_CARD);
  const [expiry, setExpiry] = useState('12/30');
  const [code, setCode] = useState('123');
  const digits = number.replace(/\D/g, '');
  const missing =
    digits.length < 16
      ? 'Il manque des chiffres à la carte'
      : expiry.length < 5
        ? "Indiquez la date d'expiration"
        : code.length < 3
          ? 'Indiquez le code de sécurité'
          : null;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Carte bancaire"
      footer={
        <Button
          title={missing ?? 'Utiliser cette carte'}
          disabled={missing !== null}
          onPress={() => {
            onSave(digits.slice(-4));
            onClose();
          }}
        />
      }
    >
      <AppText variant="secondary" color="secondary">
        Démonstration : le paiement est simulé. N'écrivez pas votre vraie carte.
      </AppText>
      <TextField
        label="Numéro de carte"
        icon={CreditCard}
        keyboardType="number-pad"
        value={number}
        onChangeText={(text) =>
          setNumber(
            text
              .replace(/\D/g, '')
              .slice(0, 16)
              .replace(/(.{4})(?=.)/g, '$1 '),
          )
        }
      />
      <View style={styles.pair}>
        <View style={styles.flex}>
          <TextField
            label="Expiration"
            placeholder="MM/AA"
            keyboardType="number-pad"
            value={expiry}
            onChangeText={(text) =>
              setExpiry(
                text
                  .replace(/\D/g, '')
                  .slice(0, 4)
                  .replace(/^(\d{2})(?=\d)/, '$1/'),
              )
            }
          />
        </View>
        <View style={styles.flex}>
          <TextField
            label="Code de sécurité"
            keyboardType="number-pad"
            value={code}
            onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 3))}
          />
        </View>
      </View>
    </Sheet>
  );
}

export default function Checkout() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['application', id],
    queryFn: () => services.applications.get(id),
  });
  const company = useAccount()?.user.company;
  const [card, setCard] = useState(DEMO_CARD.slice(-4));
  const [editing, setEditing] = useState(false);
  const [booking, setBooking] = useState<string | null>(null);
  const [invoice, setInvoice] = useState(false);
  const pay = useAction(services.bookings.pay, { onSuccess: setBooking });
  if (!query.data) {
    return (
      <Screen title="Récapitulatif">
        <PageStates query={query} errorTitle="Impossible d'afficher le récapitulatif" />
      </Screen>
    );
  }
  const { listing, jobber, price } = query.data;
  const base = jobPrice(listing.pricing, price);
  const total = formatMoney(totalToPay(base));

  if (booking) {
    return (
      <Success
        person={jobber}
        title="Paiement effectué"
        body={`${total} sont gardés jusqu'à la validation du travail. Vous pouvez maintenant discuter avec ${jobber.name}.`}
      >
        {company && (
          <Button
            variant="secondary"
            icon={FileText}
            title={invoice ? 'Facture téléchargée' : 'Télécharger la facture'}
            onPress={() => setInvoice(true)}
          />
        )}
        <Button
          title={`Écrire à ${jobber.name}`}
          onPress={() => {
            router.dismissTo('/prestataire');
            router.push({ pathname: '/conversation/[id]', params: { id: booking } });
          }}
        />
        <Button
          variant="secondary"
          title="Plus tard"
          onPress={() => router.dismissTo('/prestataire')}
        />
      </Success>
    );
  }

  const free = canCancelForFree(listing.startsAt, new Date());
  return (
    <Screen
      title="Récapitulatif"
      footer={
        <Button
          title={pay.isPending ? 'Paiement en cours' : `Payer ${total}`}
          disabled={pay.isPending}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            pay.mutate(id);
          }}
        />
      }
    >
      <View style={styles.person}>
        <Avatar person={jobber} size={64} />
        <View style={styles.flex}>
          <AppText variant="h1" style={styles.name}>
            {jobber.name}
          </AppText>
          <RatingLine rating={jobber.rating} />
        </View>
      </View>
      <WorkCard
        when={formatWhen(listing.startsAt)}
        title={listing.title}
        place={placeLabel(listing.place)}
        photo={listing.photos[0]}
      />
      <Lines
        lines={[
          { label: pricingLabel(listing.pricing, base), value: formatMoney(base) },
          { label: 'Frais Agnissa (10\u00a0%)', value: formatMoney(prestataireFee(base)) },
        ]}
        total={{ label: 'Total', value: total, big: true }}
      />
      <View style={[styles.safe, { backgroundColor: colors.fill }]}>
        <Info icon={Lock} title="Votre argent est gardé">
          Versement à {jobber.name} quand vous validez le travail.
        </Info>
        <Info icon={Calendar} title="Annulation gratuite">
          {free
            ? `Jusqu'à ${formatWhenInline(freeCancellationUntil(listing.startsAt))}, soit 24\u00a0h avant.`
            : "Le travail commence dans moins de 24\u00a0h : l'annulation gratuite n'est plus possible."}
        </Info>
        {company && <Info icon={FileText} title={`Facture au nom de ${company.legalName}`} />}
      </View>
      <Row
        first
        icon={CreditCard}
        title={`Carte bancaire •••• ${card}`}
        right={
          <AppText variant="label" color="primary">
            Changer
          </AppText>
        }
        onPress={() => setEditing(true)}
      />
      <CardSheet open={editing} onClose={() => setEditing(false)} onSave={setCard} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  pair: { flexDirection: 'row', gap: 12 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { fontSize: 22, lineHeight: 28 },
  safe: { gap: 16, padding: 16, borderRadius: radius.control },
});
