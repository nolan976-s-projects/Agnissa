import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { TextField } from '@/components/field';
import { Lock } from '@/components/icons';
import { RadioRow } from '@/components/radio-row';
import { goBack, Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { Message, PageStates } from '@/components/states';
import { Success } from '@/components/success';
import { Info, WorkCard } from '@/components/summary';
import { AUTO_VALIDATION_HOURS, autoValidationAt, validationTimeLeft } from '@/domain/booking';
import { placeLabel } from '@/domain/communes';
import { totalToPay } from '@/domain/fees';
import {
  formatDay,
  formatMoney,
  formatSlot,
  formatTimeLeft,
  formatWhenInline,
} from '@/domain/format';
import { useAction } from '@/hooks/use-action';
import { useNow } from '@/hooks/use-now';
import { services } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const reasons = [
  "Le travail n'est pas terminé",
  "Ce n'est pas ce qui était demandé",
  "Personne n'est venu",
  'Autre problème',
];

export default function Validate() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['booking', id], queryFn: () => services.bookings.get(id) });
  const now = useNow();
  const [sheet, setSheet] = useState<'confirm' | 'problem' | null>(null);
  const [result, setResult] = useState<'validated' | 'disputed' | null>(null);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const finish = (next: 'validated' | 'disputed') => () => {
    setSheet(null);
    setResult(next);
  };
  const validate = useAction(services.bookings.validate, { onSuccess: finish('validated') });
  const dispute = useAction(() => services.bookings.dispute(id, { reason, details }), {
    onSuccess: finish('disputed'),
  });
  const booking = query.data;
  const home = () => router.dismissTo('/prestataire');

  if (!booking) {
    return (
      <Screen title="Valider le travail">
        <PageStates query={query} errorTitle="Impossible d'afficher la prestation" />
      </Screen>
    );
  }
  const { jobber, listing } = booking;
  if (result === 'validated') {
    return (
      <Success
        title="Travail validé"
        body={`L'argent est versé à ${jobber.name}. Votre avis aidera les autres à choisir.`}
      >
        <Button
          title="Laisser un avis"
          onPress={() => router.replace({ pathname: '/review/[id]', params: { id } })}
        />
        <Button variant="secondary" title="Plus tard" onPress={home} />
      </Success>
    );
  }
  if (result === 'disputed') {
    return (
      <Success
        icon={Lock}
        iconColor="primary"
        title="Problème signalé"
        body={`Votre argent reste gardé et la validation automatique est arrêtée. Vous pouvez aussi en parler directement avec ${jobber.name}.`}
      >
        <Button
          title={`Écrire à ${jobber.name}`}
          onPress={() => router.replace({ pathname: '/conversation/[id]', params: { id } })}
        />
        <Button variant="secondary" title="Fermer" onPress={home} />
      </Success>
    );
  }
  const deadline = autoValidationAt(booking);
  if (!deadline) {
    return (
      <Screen title="Valider le travail">
        <Message
          title="Rien à valider"
          body={
            booking.status === 'released'
              ? `Ce travail est déjà validé et ${jobber.name} a reçu l'argent.`
              : 'Vous pourrez valider quand le travail sera terminé.'
          }
          actions={[{ title: 'Retour', onPress: goBack }]}
        />
      </Screen>
    );
  }
  const left = validationTimeLeft(booking, now);
  const total = formatMoney(totalToPay(booking.price));
  return (
    <Screen
      title="Valider le travail"
      footer={
        <>
          <Button title="Valider le travail" onPress={() => setSheet('confirm')} />
          <Button
            variant="secondary"
            title="Signaler un problème"
            onPress={() => setSheet('problem')}
          />
        </>
      }
    >
      <View style={styles.person}>
        <Avatar person={jobber} size={64} />
        <AppText variant="h1" style={styles.title}>
          {jobber.name} a terminé le travail
        </AppText>
      </View>
      <WorkCard
        when={`${formatDay(listing.startsAt, now)}, ${formatSlot(listing.startsAt, listing.pricing)}`}
        title={listing.title}
        place={placeLabel(listing.place)}
        photo={listing.photos[0]}
      />
      <View style={[styles.time, { backgroundColor: colors.fill }]}>
        <AppText variant="secondary" color="secondary">
          Il vous reste
        </AppText>
        <AppText variant="amount">{formatTimeLeft(left)}</AppText>
        <View style={[styles.track, { backgroundColor: colors.soft }]}>
          <View
            style={[
              styles.bar,
              {
                width: `${Math.min(100, (left / (AUTO_VALIDATION_HOURS * 3_600_000)) * 100)}%`,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </View>
        <AppText variant="secondary">
          Sans réponse, le travail sera validé automatiquement {formatWhenInline(deadline, now)}.
        </AppText>
      </View>
      <Info icon={Lock} title={`${total} gardés`}>
        Versement à {jobber.name} quand vous validez.
      </Info>

      <Sheet
        open={sheet === 'confirm'}
        onClose={() => setSheet(null)}
        title="Verser l'argent ?"
        footer={
          <>
            <Button
              title="Oui, valider"
              loading={validate.isPending}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                validate.mutate(id);
              }}
            />
            <Button variant="secondary" title="Pas encore" onPress={() => setSheet(null)} />
          </>
        }
      >
        <AppText>
          {jobber.name} recevra l'argent et vous ne pourrez plus signaler de problème.
        </AppText>
      </Sheet>
      <Sheet
        open={sheet === 'problem'}
        onClose={() => setSheet(null)}
        title="Que s'est-il passé ?"
        footer={
          <Button
            title={reason ? 'Envoyer' : 'Choisissez un problème'}
            disabled={!reason}
            loading={dispute.isPending}
            onPress={() => dispute.mutate(undefined)}
          />
        }
      >
        <View accessibilityRole="radiogroup">
          {reasons.map((text, i) => (
            <RadioRow
              key={text}
              first={i === 0}
              label={text}
              selected={reason === text}
              onPress={() => setReason(text)}
            />
          ))}
        </View>
        <TextField
          label="Expliquez en quelques mots"
          hideLabel
          multiline
          maxLength={400}
          placeholder="Expliquez en quelques mots"
          value={details}
          onChangeText={setDetails}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { flex: 1, fontSize: 22, lineHeight: 28 },
  time: { padding: 16, borderRadius: radius.card },
  track: { height: 6, marginTop: 8, marginBottom: 12, borderRadius: 3, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3 },
});
