import * as Linking from 'expo-linking';
import { Platform, StyleSheet, View } from 'react-native';

import { placeLabel } from '@/domain/communes';
import { formatDay, formatDuration, formatSlot } from '@/domain/format';
import type { Listing } from '@/domain/types';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Photo } from './avatar';
import { Button } from './button';
import { Calendar, MapPin } from './icons';
import { MapCard } from './map-card';
import { Info } from './summary';
import { toast } from './toast';

/** Photo, titre et montant en haut d'une prestation. */
export function BookingHead({ listing, money }: { listing: Listing; money: string }) {
  return (
    <View style={styles.head}>
      <Photo photo={listing.photos[0]} style={styles.photo} />
      <View style={styles.flex}>
        <AppText variant="h2">{listing.title}</AppText>
        <AppText variant="secondary" color="secondary">
          {money}
        </AppText>
      </View>
    </View>
  );
}

async function openDirections({ latitude, longitude }: Listing['exact']['point'], label: string) {
  const at = `${latitude},${longitude}`;
  const url = Platform.select({
    ios: `https://maps.apple.com/?daddr=${at}`,
    android: `geo:${at}?q=${at}(${encodeURIComponent(label)})`,
    default: `https://www.google.com/maps/dir/?api=1&destination=${at}`,
  });
  try {
    await Linking.openURL(url);
  } catch {
    toast("Aucune application de cartes n'est disponible.");
  }
}

/** Quand et où, avec le lieu exact : réservé aux prestations payées. */
export function BookingPlace({ listing, directions }: { listing: Listing; directions?: boolean }) {
  const { colors } = useTheme();
  const label = placeLabel(listing.place);
  const { point, landmarks } = listing.exact;
  const line = { borderTopColor: colors.line };
  return (
    <View>
      <View style={[styles.block, line]}>
        <Info
          icon={Calendar}
          title={`${formatDay(listing.startsAt)}, ${formatSlot(listing.startsAt, listing.pricing)}`}
        >
          {formatDuration(listing.pricing)}
        </Info>
      </View>
      <View style={[styles.block, line]}>
        <MapCard point={point} label={label} height={150} />
        <Info icon={MapPin} title={label}>
          {landmarks ? `Repères : ${landmarks}` : 'Aucun repère indiqué'}
        </Info>
        {directions && (
          <Button
            variant="secondary"
            icon={MapPin}
            title="Itinéraire"
            onPress={() => openDirections(point, listing.title)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: { width: 72, height: 72, borderRadius: radius.control },
  block: { gap: 12, paddingVertical: 14, borderTopWidth: 1 },
});
