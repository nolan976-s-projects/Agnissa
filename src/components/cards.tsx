import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { formatDuration, formatPrice, formatWhen } from '@/domain/format';
import { placeLabel } from '@/domain/communes';
import type { JobberSummary, ListingView } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Avatar, Photo } from './avatar';
import { Badge, badgeOf } from './badge';
import { Button } from './button';
import { Icon } from './icon';
import { ChevronRight } from './icons';
import { usePhotoOrigin } from './photo-hero';
import { RatingLine } from './stars';
import { Tap } from './tap';

/** Carte d'annonce d'une rangée de l'accueil jobber. */
export function ListingCard({
  listing,
  width,
  imageHeight,
}: {
  listing: ListingView;
  width: number | '100%';
  imageHeight: number;
}) {
  const { colors } = useTheme();
  const photo = listing.photos[0];
  const { ref, open } = usePhotoOrigin(photo, radius.card);
  const when = formatWhen(listing.startsAt);
  return (
    <Tap
      accessibilityLabel={`${listing.title}, ${placeLabel(listing.place)}, ${when}, ${formatDuration(listing.pricing)}`}
      onPress={() =>
        open(() => router.push({ pathname: '/jobber/listing/[id]', params: { id: listing.id } }))
      }
      style={[styles.card, { width, backgroundColor: colors.surface, borderColor: colors.line }]}
    >
      <View ref={ref} collapsable={false}>
        <Photo photo={photo} style={{ height: imageHeight }} />
      </View>
      <View style={styles.body}>
        <View style={styles.texts}>
          <AppText variant="strong" numberOfLines={2}>
            {listing.title}
          </AppText>
          <AppText variant="secondary" color="secondary" numberOfLines={1}>
            {placeLabel(listing.place)}
          </AppText>
          {listing.author.isCompany && <Badge label="Entreprise" style={styles.badge} />}
        </View>
        <View style={[styles.meta, { borderTopColor: colors.line }]}>
          <AppText variant="label">{when}</AppText>
          <AppText variant="secondary" color="secondary">
            {formatDuration(listing.pricing)}
          </AppText>
        </View>
      </View>
    </Tap>
  );
}

/** La même annonce dans une liste : recherche ou « Voir tout ». */
export function ListingRow({ listing }: { listing: ListingView }) {
  const { colors } = useTheme();
  const photo = listing.photos[0];
  const { ref, open } = usePhotoOrigin(photo, radius.small);
  const detail = `${listing.place.village}, ${formatWhen(listing.startsAt).toLowerCase()}`;
  return (
    <Tap
      accessibilityLabel={`${listing.title}, ${detail}`}
      onPress={() =>
        open(() => router.push({ pathname: '/jobber/listing/[id]', params: { id: listing.id } }))
      }
      style={[styles.row, { borderTopColor: colors.line }]}
    >
      <View ref={ref} collapsable={false}>
        <Photo photo={photo} style={styles.thumb} />
      </View>
      <View style={styles.flex}>
        <AppText variant="strong">{listing.title}</AppText>
        <AppText variant="secondary" color="secondary">
          {detail}
        </AppText>
      </View>
      <Icon icon={ChevronRight} size={20} color="secondary" />
    </Tap>
  );
}

/** Carte d'un jobber avec qui on a déjà travaillé. */
export function JobberCard({ jobber, onHire }: { jobber: JobberSummary; onHire: () => void }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        styles.jobber,
        { backgroundColor: colors.surface, borderColor: colors.line },
      ]}
    >
      <Tap
        accessibilityLabel={`Voir le profil de ${jobber.name}`}
        onPress={() => router.push({ pathname: '/person/[id]', params: { id: jobber.id } })}
        style={styles.jobberHead}
      >
        <Avatar person={jobber} size={52} />
        <View style={styles.flex}>
          <AppText variant="strong">{jobber.name}</AppText>
          <AppText variant="secondary" color="secondary" numberOfLines={1}>
            {jobber.trade}
          </AppText>
        </View>
      </Tap>
      <View style={styles.meta0}>
        <Badge label={badgeOf(jobber)} />
        <AppText variant="label">{formatPrice(jobber.hourlyRate, 'hourly')}</AppText>
      </View>
      <RatingLine rating={jobber.rating} />
      <Button small variant="secondary" title="Proposer un job" onPress={onHire} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  card: { overflow: 'hidden', borderWidth: 1, borderRadius: radius.card },
  body: { gap: 12, padding: 16 },
  texts: { gap: 2 },
  badge: { marginTop: 6 },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  meta0: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  row: {
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  thumb: { width: 56, height: 56, borderRadius: radius.small },
  jobber: { width: 240, gap: 10, padding: 14 },
  jobberHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
