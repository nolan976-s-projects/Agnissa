import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Photo } from '@/components/avatar';
import { Badge, badgeOf } from '@/components/badge';
import { Button } from '@/components/button';
import { asOptions, Chips } from '@/components/chip';
import { IconButton } from '@/components/icon-button';
import { SlidersHorizontal } from '@/components/icons';
import { usePhotoOrigin } from '@/components/photo-hero';
import { TabHeader } from '@/components/screen';
import { SearchField } from '@/components/search-field';
import { Sheet } from '@/components/sheet';
import { RatingLine } from '@/components/stars';
import { Block, ListStates, Skeleton } from '@/components/states';
import { Toggle } from '@/components/toggle';
import { CATEGORIES } from '@/domain/categories';
import { COMMUNE_NAMES, placeLabel } from '@/domain/communes';
import { formatPrice } from '@/domain/format';
import type { CategoryId } from '@/domain/types';
import { openWithAccount } from '@/hooks/use-account';
import { useList } from '@/hooks/use-list';
import { services, type JobberSummary } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const CARD = 250;
const STEP = CARD + 4;

type Filter = 'all' | 'favorites' | CategoryId;
const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'favorites', label: 'Favoris' },
  ...CATEGORIES.map(({ id, name }) => ({ value: id, label: name })),
];

/** Carte de l'éventail : droite et bleue au centre, penchée et plus basse vers les bords. */
function FanCard({
  jobber,
  index,
  scrollX,
}: {
  jobber: JobberSummary;
  index: number;
  scrollX: SharedValue<number>;
}) {
  const { colors } = useTheme();
  const flat = useReducedMotion();
  const portrait = jobber.portrait ?? jobber.avatar;
  const { ref, open } = usePhotoOrigin(portrait, radius.control);
  const card = useAnimatedStyle(() => {
    const ratio = Math.max(-1, Math.min(1, index - scrollX.get() / STEP));
    const away = Math.abs(ratio);
    return {
      zIndex: Math.round(100 * (1 - away)) + 1,
      backgroundColor: interpolateColor(away, [0, 0.6], [colors.accent, colors.fill]),
      transform: flat
        ? []
        : [
            { translateY: 18 * away },
            { rotate: `${8 * ratio}deg` },
            { scale: interpolate(away, [0, 1], [1, 0.94]) },
          ],
    };
  });
  const centered = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(index - scrollX.get() / STEP), [0, 0.6], [1, 0], 'clamp'),
  }));
  const aside = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(index - scrollX.get() / STEP), [0, 0.6], [0, 1], 'clamp'),
  }));
  const texts = (color: 'onAccent' | 'text', soft: 'onAccentSoft' | 'secondary') => (
    <View style={styles.texts}>
      <View>
        <View style={styles.between}>
          <AppText
            variant="h1"
            accessibilityRole="text"
            color={color}
            numberOfLines={1}
            style={styles.name}
          >
            {jobber.name}
          </AppText>
          <AppText variant="h2" accessibilityRole="text" color={color}>
            {formatPrice(jobber.hourlyRate, 'hourly')}
          </AppText>
        </View>
        <AppText color={color} numberOfLines={1}>
          {jobber.trade}
        </AppText>
        <View style={[styles.between, styles.place]}>
          <AppText variant="secondary" color={soft} numberOfLines={1} style={styles.flex}>
            {placeLabel(jobber.place)}
          </AppText>
          <Badge label={badgeOf(jobber)} onAccent={color === 'onAccent'} style={styles.badge} />
        </View>
      </View>
      <RatingLine rating={jobber.rating} color={color} />
    </View>
  );
  return (
    <Animated.View style={[styles.card, card]}>
      {portrait ? (
        <View ref={ref} collapsable={false} style={styles.portrait}>
          <Photo
            photo={portrait}
            contentPosition={{ top: '20%', left: '50%' }}
            style={StyleSheet.absoluteFill}
          />
        </View>
      ) : (
        <View style={[styles.portrait, styles.initial, { backgroundColor: colors.soft }]}>
          <AppText variant="amount" color="primary" style={styles.big} maxFontSizeMultiplier={1}>
            {jobber.name.charAt(0)}
          </AppText>
        </View>
      )}
      {/* Deux calques de texte : on fond de l'un à l'autre sans animer la couleur de chaque texte. */}
      <View>
        <Animated.View style={centered}>{texts('onAccent', 'onAccentSoft')}</Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, aside]} aria-hidden>
          {texts('text', 'secondary')}
        </Animated.View>
      </View>
      <View style={styles.button}>
        <Button
          small
          variant="secondary"
          title="Voir le profil"
          onPress={() =>
            open(() => router.push({ pathname: '/person/[id]', params: { id: jobber.id } }))
          }
        />
      </View>
    </Animated.View>
  );
}

function Fan({ jobbers }: { jobbers: JobberSummary[] }) {
  const { width } = useWindowDimensions();
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.set(event.contentOffset.x);
  });
  return (
    <Animated.ScrollView
      horizontal
      onScroll={onScroll}
      scrollEventThrottle={16}
      snapToInterval={STEP}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.fan, { paddingHorizontal: (width - CARD) / 2 }]}
    >
      {jobbers.map((jobber, index) => (
        <FanCard key={jobber.id} jobber={jobber} index={index} scrollX={scrollX} />
      ))}
    </Animated.ScrollView>
  );
}

const fanSkeleton = (
  <Skeleton>
    <View style={styles_skeleton()}>
      <Block width={210} height={400} round={radius.card} />
      <Block width={CARD} height={448} round={radius.card} />
      <Block width={210} height={400} round={radius.card} />
    </View>
  </Skeleton>
);

function styles_skeleton() {
  return {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    overflow: 'hidden',
    paddingTop: 12,
  } as const;
}

export default function Find() {
  const params = useLocalSearchParams<{ filter?: Filter }>();
  const [filter, setFilter] = useState<Filter>(params.filter ?? 'all');
  // « Voir tout » des favoris rouvre cet onglet avec un autre filtre.
  const [opened, setOpened] = useState(params.filter);
  if (params.filter !== opened) {
    setOpened(params.filter);
    if (params.filter) setFilter(params.filter);
  }
  const [search, setSearch] = useState('');
  const [commune, setCommune] = useState<string | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sheet, setSheet] = useState(false);
  const criteria = {
    query: search,
    commune: commune ?? undefined,
    verifiedOnly,
    favoritesOnly: filter === 'favorites',
    category: filter === 'all' || filter === 'favorites' ? undefined : filter,
  };
  const query = useList('jobbers', [criteria], () => services.jobbers.search(criteria));
  const count = query.items.length;
  const people = count > 1 ? `${count} personnes` : `${count} personne`;
  const noFavorite = filter === 'favorites' && !search && !commune && !verifiedOnly;

  return (
    <View style={styles.flex}>
      <TabHeader title="Trouver quelqu'un" />
      <View style={styles.search}>
        <SearchField
          label="Rechercher un service ou un prénom"
          placeholder="Service ou prénom"
          value={search}
          onChangeText={setSearch}
        />
        <IconButton
          icon={SlidersHorizontal}
          color="primary"
          badge={Boolean(commune || verifiedOnly)}
          label={commune || verifiedOnly ? 'Filtres, actifs' : 'Filtres'}
          onPress={() => setSheet(true)}
        />
      </View>
      <View style={styles.chips}>
        <Chips scroll options={filters} selected={[filter]} onToggle={setFilter} />
      </View>
      <View style={styles.main}>
        <ListStates
          query={query}
          skeleton={fanSkeleton}
          errorTitle="Impossible d'afficher les profils"
          offlineText="Voici les profils de votre dernière visite."
          empty={{
            title: noFavorite ? 'Pas encore de favori' : "Personne pour l'instant",
            body: noFavorite
              ? 'Touchez le cœur sur un profil pour le retrouver ici.'
              : 'Publiez une annonce : les personnes intéressées vous répondront.',
            actions: [
              {
                title: 'Publier une annonce',
                onPress: () => openWithAccount('publish', '/prestataire/publish'),
              },
            ],
          }}
        >
          {(jobbers) => (
            <>
              <AppText variant="strong" center accessibilityLiveRegion="polite">
                {people}
              </AppText>
              {/* La clé ramène l'éventail au début quand les résultats changent. */}
              <Fan key={jobbers.map((j) => j.id).join()} jobbers={jobbers} />
            </>
          )}
        </ListStates>
      </View>
      <Sheet
        open={sheet}
        onClose={() => setSheet(false)}
        title="Filtres"
        footer={
          <>
            <Button title={`Voir ${people}`} onPress={() => setSheet(false)} />
            {(commune || verifiedOnly) && (
              <Button
                variant="secondary"
                title="Effacer les filtres"
                onPress={() => {
                  setCommune(null);
                  setVerifiedOnly(false);
                }}
              />
            )}
          </>
        }
      >
        <AppText variant="label">Commune</AppText>
        <Chips
          options={asOptions(['Toutes', ...COMMUNE_NAMES])}
          selected={[commune ?? 'Toutes']}
          onToggle={(value) => setCommune(value === 'Toutes' ? null : value)}
        />
        <Toggle
          label="Identité vérifiée seulement"
          value={verifiedOnly}
          onChange={setVerifiedOnly}
        />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 20, paddingRight: 12 },
  chips: { paddingTop: 10 },
  main: { flex: 1, paddingTop: 12, paddingBottom: 84 },
  fan: { gap: 4, paddingTop: 6, paddingBottom: 32 },
  card: { width: CARD, padding: 6, borderRadius: radius.card },
  portrait: { flex: 1, minHeight: 140, borderRadius: radius.control, overflow: 'hidden' },
  initial: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  big: { fontSize: 88, lineHeight: 104 },
  texts: { gap: 10, paddingTop: 14, paddingHorizontal: 10 },
  between: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: { flexShrink: 1, fontSize: 24, lineHeight: 30 },
  place: { alignItems: 'center', minHeight: 26 },
  badge: { alignSelf: 'center' },
  button: { paddingHorizontal: 10, paddingTop: 12, paddingBottom: 10 },
});
