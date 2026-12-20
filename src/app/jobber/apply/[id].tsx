import { useQuery } from '@tanstack/react-query';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Photo } from '@/components/avatar';
import { Button } from '@/components/button';
import { TextField } from '@/components/field';
import { ContactBan } from '@/components/legal-warning';
import { PriceInput } from '@/components/price-input';
import { Screen } from '@/components/screen';
import { PageStates } from '@/components/states';
import { Success } from '@/components/success';
import { Lines } from '@/components/summary';
import { placeLabel } from '@/domain/communes';
import { jobberFee, jobPrice, netForJobber } from '@/domain/fees';
import { formatDuration, formatMoney, formatWhen, pricingLabel } from '@/domain/format';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { useWallet } from '@/hooks/use-limit';
import { services } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export default function Apply() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['listing', id], queryFn: () => services.listings.get(id) });
  const account = useAccount();
  const wallet = useWallet();
  const [written, setPrice] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const apply = useAction(
    (price: number) => services.applications.apply({ listingId: id, price, message }),
    { onSuccess: () => setSent(true) },
  );
  const listing = query.data;
  if (sent && listing) {
    const verified = account?.user.identity === 'verified';
    return (
      <Success
        person={listing.author}
        title="Candidature envoyée"
        body={`${listing.author.name} voit votre prix, votre mot et votre profil. ${
          verified
            ? 'Vous recevrez une notification avec la réponse.'
            : 'Vérifiez votre identité pour pouvoir être choisi.'
        }`}
      >
        {!verified && (
          <Button
            title="Vérifier mon identité"
            onPress={() => {
              router.dismissTo('/jobber');
              router.push('/verify-identity');
            }}
          />
        )}
        <Button
          variant={verified ? 'primary' : 'secondary'}
          title="Revenir aux annonces"
          onPress={() => router.dismissTo('/jobber')}
        />
        <Button
          variant="secondary"
          title="Voir mes candidatures"
          onPress={() =>
            router.dismissTo({ pathname: '/jobber/bookings', params: { tab: 'applications' } })
          }
        />
      </Success>
    );
  }
  if (wallet?.limit === 'reached') return <Redirect href="/jobber/cap-reached" />;
  if (!listing || !account) {
    return (
      <Screen title="Candidater">
        <PageStates query={query} errorTitle="Impossible d'afficher l'annonce" />
      </Screen>
    );
  }
  const { pricing } = listing;
  const hourly = pricing.kind === 'hourly';
  // À l'heure, on part du tarif du profil. Au forfait, rien n'est proposé.
  const euros = written ?? (hourly ? Math.round(account.jobber.hourlyRate / 100) : 0);
  const base = jobPrice(pricing, euros * 100);
  const question = hourly ? "Votre prix à l'heure" : 'Votre prix pour tout le travail';
  return (
    <Screen
      title="Candidater"
      footer={
        <Button
          title={euros ? 'Envoyer ma candidature' : 'Indiquez votre prix'}
          disabled={!euros}
          loading={apply.isPending}
          onPress={() => apply.mutate(euros * 100)}
        />
      }
    >
      <View style={styles.head}>
        <Photo photo={listing.photos[0]} style={styles.photo} />
        <View style={styles.flex}>
          <AppText variant="strong">{listing.title}</AppText>
          <AppText variant="secondary" color="secondary">
            {placeLabel(listing.place)}
          </AppText>
          <AppText variant="secondary" color="secondary">
            {formatWhen(listing.startsAt)}, {formatDuration(pricing).toLowerCase()}
          </AppText>
        </View>
      </View>
      <View style={[styles.price, { borderTopColor: colors.line }]}>
        <AppText variant="strong" center>
          {question}
        </AppText>
        <PriceInput label={question} kind={pricing.kind} value={euros} onChange={setPrice} />
        <View
          accessibilityLiveRegion="polite"
          style={[styles.sums, { backgroundColor: colors.fill }]}
        >
          <Lines
            lines={[
              {
                label: hourly ? pricingLabel(pricing, base) : 'Votre prix',
                value: formatMoney(base),
              },
              { label: 'Frais Agnissa (5\u00a0%)', value: formatMoney(-jobberFee(base)) },
            ]}
            total={{ label: 'Vous recevez', value: formatMoney(netForJobber(base)) }}
          />
        </View>
      </View>
      <TextField
        label="Un mot pour le prestataire (facultatif)"
        placeholder="Votre expérience, votre matériel"
        multiline
        maxLength={200}
        value={message}
        onChangeText={setMessage}
        helper="Il s'affiche avec votre candidature."
      />
      <ContactBan />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: { width: 64, height: 64, borderRadius: radius.control },
  price: { gap: 10, paddingTop: 20, borderTopWidth: 1 },
  sums: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: radius.control },
});
