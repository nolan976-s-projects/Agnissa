import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { FloatingHeader } from '@/components/floating-header';
import { Gallery } from '@/components/gallery';
import { IconButton } from '@/components/icon-button';
import { Bookmark, Share } from '@/components/icons';
import { Row } from '@/components/row';
import { Footer, Screen } from '@/components/screen';
import { ShareSheet } from '@/components/share-sheet';
import { PageStates } from '@/components/states';
import { Lines } from '@/components/summary';
import { toast } from '@/components/toast';
import { placeLabel } from '@/domain/communes';
import { formatAgo, formatDay, formatDuration, formatHour, ratingLabel } from '@/domain/format';
import { openWithAccount, useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { services } from '@/services';
import { GUTTER } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const HERO = 300;

export default function ListingDetail() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['listing', id], queryFn: () => services.listings.get(id) });
  const me = useAccount()?.user.id;
  const [scrolled, setScrolled] = useState(false);
  const [sharing, setSharing] = useState(false);
  const save = useAction((saved: boolean) => services.listings.setSaved(id, saved), {
    untilFresh: true,
  });
  const listing = query.data;
  if (!listing) {
    return (
      <Screen>
        <PageStates query={query} errorTitle="Impossible d'afficher l'annonce" />
      </Screen>
    );
  }
  const { author } = listing;
  const saved = save.isPending ? save.variables : listing.saved;
  const facts = [
    { label: 'Quand', value: `${formatDay(listing.startsAt)}\n${formatHour(listing.startsAt)}` },
    { label: 'Durée', value: formatDuration(listing.pricing) },
    { label: 'Prix', value: 'À proposer' },
  ];
  const mine = author.id === me;
  const closed = listing.status !== 'published';
  const border = { borderColor: colors.line };
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView
        scrollEventThrottle={32}
        onScroll={({ nativeEvent }) => {
          const past = nativeEvent.contentOffset.y > HERO - 60;
          if (past !== scrolled) setScrolled(past);
        }}
      >
        <Gallery photos={listing.photos} height={HERO} />
        <View style={styles.body}>
          <View style={styles.title}>
            <AppText variant="h1">{listing.title}</AppText>
            <AppText variant="secondary" color="secondary">
              {placeLabel(listing.place)}, {formatAgo(listing.createdAt)}
            </AppText>
          </View>
          <View style={[styles.facts, border]}>
            {facts.map(({ label, value }) => (
              <View key={label} style={styles.fact} accessible>
                <AppText variant="small" color="secondary">
                  {label}
                </AppText>
                <AppText variant="strong">{value}</AppText>
              </View>
            ))}
          </View>
          {listing.details !== '' && <AppText variant="body">{listing.details}</AppText>}
          {listing.answers.length > 0 && (
            <View style={styles.section}>
              <AppText variant="h2">À savoir</AppText>
              <Lines
                lines={listing.answers.map(({ name, values }) => ({
                  label: name,
                  value: values.map((v, i) => (i ? v.toLowerCase() : v)).join(', '),
                }))}
              />
            </View>
          )}
          <View>
            <AppText variant="h2">Publiée par</AppText>
            <Row
              first
              person={author}
              title={author.name}
              subtitle={`${ratingLabel(author.rating)}, ${
                author.isCompany
                  ? 'entreprise vérifiée'
                  : author.identity === 'verified'
                    ? 'identité vérifiée'
                    : 'identité non vérifiée'
              }`}
              onPress={() => router.push({ pathname: '/person/[id]', params: { id: author.id } })}
            />
          </View>
        </View>
      </ScrollView>
      <FloatingHeader title={listing.title} solid={scrolled}>
        <IconButton
          icon={Share}
          size={21}
          label="Partager l'annonce"
          onPress={() => setSharing(true)}
        />
        <IconButton
          icon={Bookmark}
          size={21}
          color="primary"
          filled={saved}
          label={saved ? 'Retirer ce job des enregistrements' : 'Enregistrer ce job'}
          onPress={() => {
            save.mutate(!saved);
            toast(saved ? 'Job retiré' : 'Job enregistré dans votre profil');
          }}
        />
      </FloatingHeader>
      <Footer>
        {mine ? (
          <Button
            title="Voir les candidats"
            onPress={() =>
              router.push({ pathname: '/prestataire/candidates/[id]', params: { id } })
            }
          />
        ) : (
          <Button
            title={
              listing.applied
                ? 'Candidature envoyée'
                : closed
                  ? "Cette annonce n'est plus ouverte"
                  : 'Candidater'
            }
            disabled={listing.applied || closed}
            onPress={() =>
              openWithAccount('apply', { pathname: '/jobber/apply/[id]', params: { id } })
            }
          />
        )}
      </Footer>
      <ShareSheet
        open={sharing}
        onClose={() => setSharing(false)}
        title="Partager l'annonce"
        path={`/jobber/listing/${id}`}
        text={`${listing.title}, ${placeLabel(listing.place)} :`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { gap: 20, paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 28 },
  title: { gap: 4 },
  facts: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  fact: { flex: 1, gap: 2 },
  section: { gap: 12 },
});
