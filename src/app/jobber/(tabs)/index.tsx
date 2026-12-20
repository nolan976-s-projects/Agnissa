import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { ListingCard } from '@/components/cards';
import { Glass } from '@/components/glass';
import { Icon } from '@/components/icon';
import { ChevronRight, Search, TriangleAlert } from '@/components/icons';
import { ModeSwitch } from '@/components/mode-switch';
import { NotificationBell } from '@/components/notifications';
import { Section } from '@/components/row';
import { TAB_BAR_SPACE } from '@/components/screen';
import { SnapRow } from '@/components/snap-row';
import { Block, ListStates, Skeleton } from '@/components/states';
import { Tap } from '@/components/tap';
import { limitRatio } from '@/domain/limits';
import { openWithAccount } from '@/hooks/use-account';
import { useWallet } from '@/hooks/use-limit';
import { useList } from '@/hooks/use-list';
import { services } from '@/services';
import { useSession } from '@/state/session';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const rows = [
  { row: 'near', title: 'Près de chez vous', width: 284, imageHeight: 148 },
  { row: 'field', title: 'Dans votre domaine', width: 236, imageHeight: 124 },
  { row: 'other', title: 'Essayer autre chose', width: 284, imageHeight: 148 },
] as const;

async function loadRows() {
  const lists = await Promise.all(rows.map(({ row }) => services.listings.search({ row })));
  return rows
    .map((row, i) => ({ ...row, listings: lists[i] }))
    .filter(({ listings }) => listings.length > 0);
}

const skeleton = (
  <Skeleton>
    <View style={{ gap: 20, paddingTop: 12 }}>
      {[0, 1].map((i) => (
        <View key={i} style={{ gap: 14, paddingHorizontal: GUTTER }}>
          <Block width="52%" height={22} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Block width={284} height={248} round={radius.card} />
            <Block width={284} height={248} round={radius.card} />
          </View>
        </View>
      ))}
    </View>
  </Skeleton>
);

/** Rappel du plafond, à partir de 80 %. */
function LimitCard() {
  const { colors } = useTheme();
  const wallet = useWallet();
  if (!wallet || (wallet.limit !== 'warning' && wallet.limit !== 'reached')) return null;
  const reached = wallet.limit === 'reached';
  const percent = Math.round(limitRatio(wallet.activity) * 100);
  return (
    <Tap
      onPress={() => router.push(reached ? '/jobber/cap-reached' : '/jobber/become-pro')}
      style={[styles.limit, { backgroundColor: colors.soft }]}
    >
      <Icon icon={TriangleAlert} color="primary" />
      <View style={styles.flex}>
        <AppText variant="strong">
          {reached ? 'Plafond de particulier atteint' : `Vous êtes à ${percent}\u00a0% du plafond`}
        </AppText>
        <AppText variant="secondary">Passez en professionnel pour continuer sans plafond.</AppText>
      </View>
      <Icon icon={ChevronRight} size={20} color="secondary" />
    </Tap>
  );
}

export default function JobberHome() {
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  const signedIn = useSession((s) => s.signedIn);
  const [notify, setNotify] = useState(false);
  const query = useList('listings', ['home', signedIn], loadRows);
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      stickyHeaderIndices={[1]}
      contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + 8 }}
    >
      <View style={[styles.brand, { paddingTop: top + 4 }]}>
        <AppText variant="h1" color="primary">
          Agnissa
        </AppText>
        <ModeSwitch mode="jobber" />
      </View>
      <View>
        <View style={styles.search}>
          <Tap
            accessibilityLabel="Rechercher un travail"
            onPress={() => router.push('/jobber/search')}
            style={styles.field}
          >
            <Glass style={[StyleSheet.absoluteFill, styles.round]} />
            <Icon icon={Search} size={20} color="secondary" />
            <AppText color="secondary" numberOfLines={1} style={styles.flex}>
              Rechercher un travail
            </AppText>
          </Tap>
          <NotificationBell mode="jobber" />
        </View>
      </View>
      <LimitCard />
      <ListStates
        query={query}
        skeleton={skeleton}
        errorTitle="Impossible d'afficher les annonces"
        offlineText="Voici les annonces de votre dernière visite."
        empty={{
          title: "Pas encore d'annonce près de chez vous",
          body: "Présentez vos services : les personnes qui cherchent quelqu'un vous trouveront.",
          actions: [
            {
              title: 'Proposer mes services',
              onPress: () => openWithAccount('offer', '/jobber/service'),
            },
            {
              variant: 'secondary',
              title: notify ? 'Vous serez prévenu' : 'Me prévenir',
              onPress: () => setNotify(!notify),
            },
          ],
        }}
      >
        {(sections) => (
          <View style={styles.sections}>
            {sections.map(({ row, title, width, imageHeight, listings }) => (
              <Section
                key={row}
                title={title}
                bleed
                action={{
                  label: 'Voir tout',
                  onPress: () => router.push({ pathname: '/jobber/search', params: { row } }),
                }}
              >
                <SnapRow itemWidth={width}>
                  {listings.slice(0, 6).map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      width={width}
                      imageHeight={imageHeight}
                    />
                  ))}
                </SnapRow>
              </Section>
            ))}
          </View>
        )}
      </ListStates>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  brand: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: GUTTER,
  },
  search: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: GUTTER,
    paddingTop: 6,
    paddingBottom: 12,
  },
  field: {
    flex: 1,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  round: { borderRadius: 24 },
  limit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: GUTTER,
    marginTop: 4,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.card,
  },
  sections: { gap: 20 },
});
