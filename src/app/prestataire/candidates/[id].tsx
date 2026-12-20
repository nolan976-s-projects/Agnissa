import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar, Photo } from '@/components/avatar';
import { Badge, badgeOf } from '@/components/badge';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Check, ChevronDown } from '@/components/icons';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { RatingLine } from '@/components/stars';
import { ListStates } from '@/components/states';
import { Tap } from '@/components/tap';
import { canBeChosen } from '@/domain/booking';
import { SORTS, sortApplications, type Sort } from '@/domain/candidates';
import { placeLabel } from '@/domain/communes';
import { jobPrice, totalToPay } from '@/domain/fees';
import { formatDuration, formatMoney, formatPrice, formatWhen, plural } from '@/domain/format';
import { useList } from '@/hooks/use-list';
import { services, type ApplicationView } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function CandidateCard({
  application,
  selected,
  onPress,
}: {
  application: ApplicationView;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const { jobber, listing, price, message } = application;
  const badge = badgeOf(jobber);
  const base = jobPrice(listing.pricing, price);
  const jobs = plural(jobber.completedJobs, 'prestation');
  const total = formatMoney(totalToPay(base));
  return (
    <Tap
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${jobber.name}, ${badge}, ${jobs}, ${formatPrice(price, listing.pricing.kind)}, total à payer ${total}. ${message}`}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: selected ? colors.soft : colors.background,
          borderColor: selected ? colors.primary : colors.line,
        },
      ]}
    >
      <View style={styles.top}>
        <View>
          <Avatar person={jobber} size={52} />
          {selected && (
            <View
              style={[styles.check, { backgroundColor: colors.primary, borderColor: colors.soft }]}
            >
              <Icon icon={Check} size={13} color="onPrimary" />
            </View>
          )}
        </View>
        <View style={styles.flex}>
          <View style={styles.name}>
            <AppText variant="strong">{jobber.name}</AppText>
            <Badge label={badge} style={selected && { backgroundColor: colors.background }} />
          </View>
          <RatingLine rating={jobber.rating} />
          <AppText variant="secondary" color="secondary">
            {jobs}
          </AppText>
        </View>
        <View style={styles.prices}>
          <AppText variant="h2" accessibilityRole="text">
            {total}
          </AppText>
          <AppText variant="secondary" color="secondary">
            {formatPrice(price, listing.pricing.kind)}
          </AppText>
          {listing.pricing.kind === 'hourly' && (
            <AppText variant="tiny" color="secondary">
              soit {formatMoney(base)}
            </AppText>
          )}
        </View>
      </View>
      {message !== '' && (
        <AppText
          variant="secondary"
          style={[styles.message, { backgroundColor: selected ? colors.background : colors.fill }]}
        >
          {message}
        </AppText>
      )}
    </Tap>
  );
}

export default function Candidates() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [sort, setSort] = useState<Sort>('rating');
  const [sorting, setSorting] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const listing = useQuery({
    queryKey: ['myListing', id],
    queryFn: () => services.listings.getMine(id),
  }).data?.listing;
  const query = useList('candidates', [id], () => services.applications.forListing(id));
  const sorted = sortApplications(query.items, sort);
  const choice = sorted.find((a) => a.id === chosen);
  const blocked = choice && !canBeChosen(choice.jobber.identity);
  const ready = query.state === 'full' || query.state === 'offline';
  const count = sorted.length;

  return (
    <Screen
      footer={
        ready &&
        count > 0 && (
          <>
            {blocked && (
              <AppText variant="secondary" accessibilityLiveRegion="polite">
                {choice.jobber.name} doit d'abord faire vérifier son identité. Vous pourrez ensuite
                choisir sa candidature.
              </AppText>
            )}
            <View style={styles.actions}>
              {choice && (
                <Button
                  variant="secondary"
                  title="Profil"
                  onPress={() =>
                    router.push({
                      pathname: '/person/[id]',
                      params: { id: choice.jobberId, application: choice.id },
                    })
                  }
                />
              )}
              <Button
                style={styles.flex}
                title={choice ? `Choisir ${choice.jobber.name}` : 'Touchez un candidat'}
                disabled={!choice || blocked}
                onPress={() =>
                  choice &&
                  router.push({ pathname: '/prestataire/checkout/[id]', params: { id: choice.id } })
                }
              />
            </View>
          </>
        )
      }
    >
      {listing && (
        <View style={styles.head}>
          <View style={styles.flex}>
            <AppText variant="h1">
              {ready ? (count ? plural(count, 'candidat') : 'Aucun candidat') : 'Candidats'}
            </AppText>
            <AppText variant="secondary" color="secondary">
              {listing.title}
            </AppText>
            <AppText variant="secondary" color="secondary">
              {formatWhen(listing.startsAt)}, {formatDuration(listing.pricing).toLowerCase()}
            </AppText>
            <AppText variant="secondary" color="secondary">
              {placeLabel(listing.place)}
            </AppText>
          </View>
          {listing.photos[0] && <Photo photo={listing.photos[0]} style={styles.photo} />}
        </View>
      )}
      <View style={styles.bleed}>
        <ListStates
          query={{ ...query, items: sorted }}
          errorTitle="Impossible d'afficher les candidats"
          offlineText="Voici les candidats de votre dernière visite."
          empty={{
            title: 'Pas encore de candidat',
            body: 'Vous recevrez une notification à chaque candidature. Vous pouvez aussi proposer votre job à un jobber.',
            actions: [
              {
                title: 'Parcourir les profils',
                onPress: () => router.dismissTo('/prestataire/find'),
              },
            ],
          }}
        >
          {(items) => (
            <View style={styles.list}>
              <View style={styles.sort}>
                <Tap
                  onPress={() => setSorting(true)}
                  accessibilityLabel={`Trier : ${SORTS[sort]}`}
                  style={styles.sortButton}
                >
                  <AppText variant="label" color="primary">
                    {SORTS[sort]}
                  </AppText>
                  <Icon icon={ChevronDown} size={18} color="primary" />
                </Tap>
                <AppText variant="secondary" color="secondary">
                  Total à payer
                </AppText>
              </View>
              {items.map((application) => (
                <CandidateCard
                  key={application.id}
                  application={application}
                  selected={application.id === chosen}
                  onPress={() => setChosen(application.id)}
                />
              ))}
            </View>
          )}
        </ListStates>
      </View>
      <Sheet open={sorting} onClose={() => setSorting(false)} title="Trier">
        <View>
          {(Object.keys(SORTS) as Sort[]).map((key, i) => (
            <Row
              key={key}
              first={i === 0}
              title={SORTS[key]}
              right={key === sort ? <Icon icon={Check} size={20} color="primary" /> : <View />}
              onPress={() => {
                setSort(key);
                setSorting(false);
              }}
            />
          ))}
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  head: { flexDirection: 'row', gap: 12 },
  photo: { width: 88, height: 88, borderRadius: radius.control },
  bleed: { marginHorizontal: -20 },
  list: { gap: 10, paddingHorizontal: 20 },
  sort: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sortButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  card: { gap: 10, padding: 12, borderWidth: 1.5, borderRadius: radius.card },
  top: { flexDirection: 'row', gap: 12 },
  name: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8 },
  check: {
    position: 'absolute',
    right: -4,
    top: 34,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prices: { alignItems: 'flex-end' },
  message: { padding: 12, borderRadius: radius.control, overflow: 'hidden' },
  actions: { flexDirection: 'row', gap: 10 },
});
