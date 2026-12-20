import { useQuery } from '@tanstack/react-query';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Chips } from '@/components/chip';
import { TextField } from '@/components/field';
import { LegalWarning } from '@/components/legal-warning';
import { PriceInput } from '@/components/price-input';
import { Screen } from '@/components/screen';
import { PageStates } from '@/components/states';
import { Success } from '@/components/success';
import { CATEGORIES } from '@/domain/categories';
import { netForJobber } from '@/domain/fees';
import { formatMoney } from '@/domain/format';
import type { CategoryId, Pricing, Service } from '@/domain/types';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { useWallet } from '@/hooks/use-limit';
import { services, type AccountView } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const DEFAULT_FIXED = 60;

function ServiceForm({ service, account }: { service?: Service; account: AccountView }) {
  const { colors } = useTheme();
  const [categories, setCategories] = useState<CategoryId[]>(service?.categories ?? []);
  const [title, setTitle] = useState(service?.title ?? '');
  const [description, setDescription] = useState(service?.description ?? '');
  const [kind, setKind] = useState<Pricing['kind']>(service?.pricing ?? 'hourly');
  // Chaque mode garde son tarif quand on passe de l'un à l'autre.
  const [prices, setPrices] = useState({
    hourly: Math.round(account.jobber.hourlyRate / 100),
    fixed: DEFAULT_FIXED,
    ...(service && { [service.pricing]: Math.round(service.price / 100) }),
  });
  const [saved, setSaved] = useState(false);
  const save = useAction(services.offers.save, { onSuccess: () => setSaved(true) });
  const euros = prices[kind];
  const missing =
    categories.length === 0
      ? 'Choisissez un service'
      : !title.trim()
        ? 'Donnez un titre'
        : !euros
          ? 'Indiquez votre tarif'
          : null;

  if (saved) {
    return (
      <Success
        person={{ name: account.user.firstName, avatar: account.user.avatar }}
        title={service ? 'Annonce modifiée' : 'Votre annonce est en ligne'}
        body="Les personnes qui cherchent quelqu'un voient maintenant votre annonce et peuvent vous proposer un job."
      >
        <Button title="Voir mes annonces" onPress={() => router.dismissTo('/jobber/services')} />
        <Button
          variant="secondary"
          title="Compléter mon profil"
          onPress={() => router.dismissTo('/jobber/profile')}
        />
      </Success>
    );
  }
  return (
    <Screen
      close
      title={service ? 'Modifier mon annonce' : 'Nouvelle annonce'}
      footer={
        <Button
          title={missing ?? (service ? 'Enregistrer' : 'Publier')}
          disabled={missing !== null}
          loading={save.isPending}
          onPress={() =>
            save.mutate({
              id: service?.id,
              categories,
              title: title.trim(),
              description: description.trim(),
              pricing: kind,
              price: euros * 100,
            })
          }
        />
      }
    >
      {account.jobber.pro !== 'approved' && <LegalWarning />}
      <View style={styles.section}>
        <AppText variant="h2">Ce que je sais faire</AppText>
        <Chips
          options={CATEGORIES.map(({ id, name }) => ({ value: id, label: name }))}
          selected={categories}
          onToggle={(id) =>
            setCategories(
              categories.includes(id) ? categories.filter((c) => c !== id) : [...categories, id],
            )
          }
        />
      </View>
      <TextField
        label="Titre de l'annonce"
        placeholder="Par exemple : ménage d'appartements"
        maxLength={50}
        value={title}
        onChangeText={setTitle}
      />
      <TextField
        label="Description"
        placeholder="Votre expérience, vos horaires, votre matériel"
        multiline
        maxLength={300}
        value={description}
        onChangeText={setDescription}
      />
      <View style={styles.section}>
        <AppText variant="h2">Mon tarif</AppText>
        <Chips
          options={[
            { value: 'hourly', label: "À l'heure" },
            { value: 'fixed', label: 'Au forfait' },
          ]}
          selected={[kind]}
          onToggle={setKind}
        />
        <PriceInput
          label="Mon tarif"
          kind={kind}
          value={euros}
          onChange={(value) => setPrices({ ...prices, [kind]: value })}
        />
        <View
          accessibilityLiveRegion="polite"
          style={[styles.net, { backgroundColor: colors.fill }]}
        >
          <AppText variant="secondary" color="secondary" style={styles.flex}>
            Vous recevez, après 5{'\u00a0'}% de frais
          </AppText>
          <AppText variant="h2" accessibilityRole="text">
            {formatMoney(netForJobber(euros * 100))}
            {kind === 'hourly' && '/h'}
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

export default function ServicePage() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const account = useAccount();
  const wallet = useWallet();
  const query = useQuery({ queryKey: ['offers', 'form'], queryFn: services.offers.mine });
  // Le plafond bloque une nouvelle annonce, pas la modification d'une annonce en ligne.
  if (!id && wallet?.limit === 'reached') return <Redirect href="/jobber/cap-reached" />;
  if (!account || !wallet || !query.data) {
    return (
      <Screen close title={id ? 'Modifier mon annonce' : 'Nouvelle annonce'}>
        <PageStates query={query} errorTitle="Impossible d'afficher l'annonce" />
      </Screen>
    );
  }
  return <ServiceForm account={account} service={query.data.find((s) => s.id === id)} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: 12 },
  net: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.control,
  },
});
