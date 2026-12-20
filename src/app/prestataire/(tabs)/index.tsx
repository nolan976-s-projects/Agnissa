import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Badge } from '@/components/badge';
import { CategoryTiles } from '@/components/category-tiles';
import { IconButton } from '@/components/icon-button';
import { MessageCircle } from '@/components/icons';
import { JOBBER_CARD_WIDTH, JobberCard } from '@/components/jobber-card';
import { ModeSwitch } from '@/components/mode-switch';
import { NotificationBell } from '@/components/notifications';
import { Row, Section } from '@/components/row';
import { TAB_BAR_SPACE } from '@/components/screen';
import { SnapRow } from '@/components/snap-row';
import { ErrorMessage, OfflineBanner, RowsSkeleton } from '@/components/states';
import { validationTimeLeft } from '@/domain/booking';
import { dashboardOf } from '@/domain/dashboard';
import { formatTimeLeft, formatWhen, ofName } from '@/domain/format';
import { openWithAccount, useAccount } from '@/hooks/use-account';
import { useList } from '@/hooks/use-list';
import { useNow } from '@/hooks/use-now';
import { useUnread } from '@/hooks/use-unread';
import { services } from '@/services';
import { useSession } from '@/state/session';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

async function loadDashboard(signedIn: boolean) {
  if (!signedIn) return [];
  const [listings, bookings, worked, favorites] = await Promise.all([
    services.listings.mine(),
    services.bookings.list('prestataire'),
    services.jobbers.worked(),
    services.jobbers.search({ favoritesOnly: true }),
  ]);
  return [
    {
      ...dashboardOf(bookings),
      toCompare: listings.filter((l) => l.applicants.length > 0),
      worked,
      favorites,
    },
  ];
}

export default function PrestataireHome() {
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  const signedIn = useSession((s) => s.signedIn);
  const account = useAccount();
  const unread = useUnread('prestataire');
  const now = useNow();
  const query = useList('dashboard', [signedIn], () => loadDashboard(signedIn));
  const data = query.items[0];
  const company = account?.user.company;
  const name = company?.legalName ?? account?.user.firstName;
  const todo = data ? data.toCompare.length + data.toValidate.length + data.toReview.length : 0;
  const ready = query.state === 'full' || query.state === 'offline';

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: top, paddingBottom: TAB_BAR_SPACE + 8 }}
    >
      <View style={styles.brand}>
        <AppText variant="h1" color="primary">
          Agnissa
        </AppText>
        {company ? (
          <Badge label="Entreprise" style={styles.center} />
        ) : (
          <ModeSwitch mode="prestataire" />
        )}
      </View>
      <View style={styles.hello}>
        <AppText variant="h1" style={styles.flex}>
          {name ? `Bonjour ${name}` : 'Bonjour'}
        </AppText>
        <IconButton
          glass
          icon={MessageCircle}
          badge={unread}
          label={unread ? `Messages, ${unread} non lus` : 'Messages'}
          onPress={() => openWithAccount('page', '/prestataire/messages')}
        />
        <NotificationBell mode="prestataire" />
      </View>

      {query.state === 'loading' && <RowsSkeleton />}
      {query.state === 'error' && (
        <ErrorMessage title="Impossible d'afficher votre accueil" onRetry={query.retry} />
      )}
      {query.state === 'offline' && (
        <OfflineBanner text="Voici votre accueil de la dernière visite." />
      )}

      {ready && (
        <View style={styles.sections}>
          {data && todo > 0 && (
            <Section title="À faire">
              {data.toCompare.map(({ listing, applicants }) => (
                <Row
                  key={listing.id}
                  photo={listing.photos[0] ?? ''}
                  title={
                    applicants.length > 1
                      ? `${applicants.length} candidats à comparer`
                      : '1 candidat à regarder'
                  }
                  subtitle={listing.title}
                  onPress={() =>
                    router.push({
                      pathname: '/prestataire/candidates/[id]',
                      params: { id: listing.id },
                    })
                  }
                />
              ))}
              {data.toValidate.map((b) => (
                <Row
                  key={b.id}
                  photo={b.listing.photos[0] ?? ''}
                  title={`Travail ${ofName(b.jobber.name)} à valider`}
                  subtitle={b.listing.title}
                  note={`Il reste ${formatTimeLeft(validationTimeLeft(b, now))}`}
                  onPress={() =>
                    router.push({ pathname: '/prestataire/validate/[id]', params: { id: b.id } })
                  }
                />
              ))}
              {data.toReview.map((b) => (
                <Row
                  key={b.id}
                  photo={b.listing.photos[0] ?? ''}
                  title="Avis à laisser"
                  subtitle={`${b.listing.title}, ${b.jobber.name}`}
                  onPress={() => router.push({ pathname: '/review/[id]', params: { id: b.id } })}
                />
              ))}
            </Section>
          )}
          {data && data.upcoming.length > 0 && (
            <Section title="Prochaines prestations">
              {data.upcoming.map((b) => (
                <Row
                  key={b.id}
                  person={b.jobber}
                  title={formatWhen(b.listing.startsAt, now)}
                  subtitle={`${b.listing.title}, ${b.jobber.name}`}
                  onPress={() =>
                    router.push({ pathname: '/prestataire/booking/[id]', params: { id: b.id } })
                  }
                />
              ))}
            </Section>
          )}
          {todo === 0 && !data?.upcoming.length && (
            <View style={[styles.blank, { backgroundColor: colors.fill }]}>
              <AppText variant="strong">Rien en cours</AppText>
              <AppText variant="secondary" color="secondary">
                Choisissez un service : les jobbers vous proposent leur prix.
              </AppText>
            </View>
          )}

          <Section title="De quoi avez-vous besoin ?">
            <CategoryTiles
              onPress={(category) =>
                openWithAccount('publish', {
                  pathname: '/prestataire/publish',
                  params: { category },
                })
              }
            />
          </Section>

          {data && data.worked.length > 0 && (
            <Section title="Refaire appel à" bleed>
              <SnapRow itemWidth={JOBBER_CARD_WIDTH}>
                {data.worked.map((jobber) => (
                  <JobberCard
                    key={jobber.id}
                    jobber={jobber}
                    onHire={() =>
                      router.push({
                        pathname: '/prestataire/publish',
                        params: { invite: jobber.id },
                      })
                    }
                  />
                ))}
              </SnapRow>
            </Section>
          )}
          {data && data.favorites.length > 0 && (
            <Section
              title="Vos jobbers favoris"
              bleed
              action={{
                label: 'Voir tout',
                onPress: () =>
                  router.navigate({
                    pathname: '/prestataire/find',
                    params: { filter: 'favorites' },
                  }),
              }}
            >
              <SnapRow itemWidth={JOBBER_CARD_WIDTH}>
                {data.favorites.map((jobber) => (
                  <JobberCard key={jobber.id} jobber={jobber} />
                ))}
              </SnapRow>
            </Section>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignSelf: 'center' },
  brand: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: GUTTER,
    paddingTop: 4,
  },
  hello: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: GUTTER,
    paddingVertical: 10,
  },
  sections: { gap: 14 },
  blank: { gap: 4, marginHorizontal: GUTTER, padding: 16, borderRadius: radius.card },
});
