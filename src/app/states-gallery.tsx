import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Chips } from '@/components/chip';
import { Screen } from '@/components/screen';
import { useAccount } from '@/hooks/use-account';
import { services } from '@/services';
import { LIST_NAMES, useGallery, type ListName, type ListState } from '@/state/gallery';
import { useSession } from '@/state/session';

const states: { value: ListState; label: string }[] = [
  { value: 'full', label: 'Normal' },
  { value: 'empty', label: 'Vide' },
  { value: 'loading', label: 'Chargement' },
  { value: 'error', label: 'Erreur' },
  { value: 'offline', label: 'Hors connexion' },
];

/** Où voir chaque liste. Les candidats et les notifications s'ouvrent depuis l'accueil. */
const pages: Record<ListName, { mode: 'jobber' | 'prestataire'; href: Href }> = {
  listings: { mode: 'jobber', href: '/jobber' },
  dashboard: { mode: 'prestataire', href: '/prestataire' },
  jobbers: { mode: 'prestataire', href: '/prestataire/find' },
  myListings: { mode: 'prestataire', href: '/prestataire/listings' },
  candidates: { mode: 'prestataire', href: '/prestataire/listings' },
  bookings: { mode: 'jobber', href: '/jobber/bookings' },
  messages: { mode: 'jobber', href: '/jobber/messages' },
  offers: { mode: 'jobber', href: '/jobber/services' },
  wallet: { mode: 'jobber', href: '/jobber/wallet' },
  notifications: { mode: 'jobber', href: '/jobber' },
};

const names = Object.keys(LIST_NAMES) as ListName[];

/** Écran caché, pour le développement : force l'état des listes et de la démo. */
export default function StatesGallery() {
  const { forced, force, clear } = useGallery();
  const account = useAccount();
  const { demo } = services;

  const see = (name: ListName) => {
    const { mode, href } = pages[name];
    useSession.getState().setMode(mode);
    router.push(href);
  };
  return (
    <Screen title="Galerie des états" contentStyle={styles.content}>
      <AppText color="secondary">
        Choisissez un état, puis ouvrez la liste. « Réessayer » la remet en état normal.
      </AppText>
      {names.map((name) => (
        <View key={name} style={styles.part}>
          <View style={styles.head}>
            <AppText variant="h2" style={styles.flex}>
              {LIST_NAMES[name]}
            </AppText>
            <Button small variant="secondary" title="Voir" onPress={() => see(name)} />
          </View>
          <Chips
            options={states}
            selected={[forced[name] ?? 'full']}
            onToggle={(state) => force(name, state === 'full' ? undefined : state)}
          />
        </View>
      ))}
      <Button variant="secondary" title="Tout remettre en état normal" onPress={clear} />
      {account && (
        <>
          <View style={styles.part}>
            <AppText variant="h2">Mon identité</AppText>
            <Chips
              selected={[account.user.identity]}
              onToggle={demo.setIdentity}
              options={[
                { value: 'unverified', label: 'Non vérifié' },
                { value: 'pending', label: 'En cours' },
                { value: 'verified', label: 'Vérifiée' },
                { value: 'retake', label: 'Photo à refaire' },
              ]}
            />
          </View>
          <View style={styles.part}>
            <AppText variant="h2">Compte professionnel</AppText>
            <Chips
              selected={[account.jobber.pro]}
              onToggle={demo.setPro}
              options={[
                { value: 'none', label: 'Particulier' },
                { value: 'pending', label: 'En cours' },
                { value: 'approved', label: 'Validé' },
                { value: 'retake', label: 'Document à refaire' },
              ]}
            />
          </View>
          <View style={styles.part}>
            <AppText variant="h2">Activité du mois</AppText>
            <View style={styles.buttons}>
              <Button
                small
                variant="secondary"
                title="Normale"
                onPress={() => demo.setActivity('normal')}
              />
              <Button
                small
                variant="secondary"
                title="Proche du plafond"
                onPress={() => demo.setActivity('warning')}
              />
              <Button
                small
                variant="secondary"
                title="Plafond atteint"
                onPress={() => demo.setActivity('reached')}
              />
            </View>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: 28, paddingTop: 12 },
  part: { gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
