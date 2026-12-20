import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ListingRow } from '@/components/cards';
import { Screen } from '@/components/screen';
import { SearchField } from '@/components/search-field';
import { ListStates } from '@/components/states';
import { plural } from '@/domain/format';
import { useList } from '@/hooks/use-list';
import { services, type ListingRow as RowName } from '@/services';

const titles: Record<RowName, string> = {
  near: 'Près de chez vous',
  field: 'Dans votre domaine',
  other: 'Essayer autre chose',
  saved: 'Jobs enregistrés',
};

/** Recherche, ou liste complète d'une rangée de l'accueil (`row`). */
export default function SearchListings() {
  const { row } = useLocalSearchParams<{ row?: RowName }>();
  const [text, setText] = useState('');
  const query = useList('listings', [row ?? 'all', text], () =>
    services.listings.search({ row, query: text }),
  );
  const ready = query.state === 'full' || query.state === 'offline';
  return (
    <Screen title={row ? titles[row] : 'Rechercher un travail'}>
      <SearchField
        label="Rechercher un travail"
        placeholder="Service, commune ou village"
        autoFocus={!row}
        value={text}
        onChangeText={setText}
      />
      <View style={styles.bleed}>
        {ready && query.items.length > 0 && (
          <AppText
            variant="secondary"
            color="secondary"
            accessibilityLiveRegion="polite"
            style={styles.count}
          >
            {plural(query.items.length, 'annonce')}
          </AppText>
        )}
        <ListStates
          query={query}
          errorTitle="Impossible d'afficher les annonces"
          offlineText="Voici les annonces de votre dernière visite."
          empty={
            row === 'saved' && !text
              ? {
                  title: 'Pas encore de job enregistré',
                  body: "Touchez le marque-page d'une annonce pour la retrouver ici.",
                }
              : {
                  title: 'Aucune annonce trouvée',
                  body: 'Essayez un autre mot, ou une commune voisine.',
                }
          }
        >
          {(listings) => (
            <View style={styles.list}>
              {listings.map((listing) => (
                <ListingRow key={listing.id} listing={listing} />
              ))}
            </View>
          )}
        </ListStates>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -20 },
  count: { paddingHorizontal: 20, paddingBottom: 8 },
  list: { paddingHorizontal: 20 },
});
