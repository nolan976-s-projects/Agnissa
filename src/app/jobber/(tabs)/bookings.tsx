import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { AppText } from '@/components/app-text';
import { DayStrip } from '@/components/day-strip';
import { Row } from '@/components/row';
import { TAB_BAR_SPACE, TabHeader } from '@/components/screen';
import { Segments } from '@/components/segments';
import { ListStates } from '@/components/states';
import { isPlanned, jobsOn, nextJob } from '@/domain/agenda';
import { placeLabel } from '@/domain/communes';
import { jobPrice, netForJobber } from '@/domain/fees';
import {
  dayKey,
  formatDate,
  formatDuration,
  formatLongDay,
  formatMoney,
  formatSlot,
  formatWhen,
  mayotteDate,
} from '@/domain/format';
import { useList } from '@/hooks/use-list';
import { useNow } from '@/hooks/use-now';
import { services, type ApplicationView, type BookingView } from '@/services';
import { GUTTER } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Tab = 'applications' | 'agenda' | 'past';
const tabs: { value: Tab; label: string }[] = [
  { value: 'applications', label: 'Candidatures' },
  { value: 'agenda', label: 'Agenda' },
  { value: 'past', label: 'Passées' },
];

async function load() {
  const [applications, bookings] = await Promise.all([
    services.applications.mine(),
    services.bookings.list('jobber'),
  ]);
  return applications.length + bookings.length > 0 ? [{ applications, bookings }] : [];
}

const openBooking = (id: string) =>
  router.push({ pathname: '/jobber/booking/[id]', params: { id } });
const net = (booking: BookingView) => formatMoney(netForJobber(booking.price));
const noteOf: Record<BookingView['status'], string | undefined> = {
  paid: undefined,
  done: 'En attente de validation',
  validated: 'Versé',
  released: 'Versé',
  disputed: 'Problème signalé, argent gardé',
  cancelled: 'Annulée',
};

function AgendaRow({ booking, first }: { booking: BookingView; first?: boolean }) {
  const { listing, other } = booking;
  return (
    <Row
      first={first}
      photo={listing.photos[0] ?? ''}
      title={listing.title}
      subtitle={`${other.name}, ${formatSlot(listing.startsAt, listing.pricing)}\n${placeLabel(listing.place)}`}
      note={noteOf[booking.status]}
      noteColor={booking.status === 'disputed' ? 'dangerText' : 'primary'}
      value={net(booking)}
      onPress={() => openBooking(booking.id)}
    />
  );
}

function Agenda({ bookings }: { bookings: BookingView[] }) {
  const { colors } = useTheme();
  const now = useNow();
  const today = dayKey(now);
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? today;
  const [year, month, date] = day.split('-').map(Number);
  const label = formatLongDay(mayotteDate(year, month - 1, date, 12));
  const jobs = jobsOn(bookings, day);
  const next = day >= today && jobs.length === 0 ? nextJob(bookings, day) : undefined;
  return (
    <>
      <DayStrip
        now={now}
        selected={day}
        onSelect={setPicked}
        markOf={(key) => {
          const list = jobsOn(bookings, key);
          if (list.length === 0) return undefined;
          return list.some(isPlanned) ? 'planned' : 'done';
        }}
      />
      <View style={styles.day}>
        <AppText variant="strong" accessibilityLiveRegion="polite" style={styles.label}>
          {day === today ? `Aujourd'hui, ${label.toLowerCase()}` : label}
        </AppText>
        {jobs.map((booking) => (
          <AgendaRow key={booking.id} booking={booking} />
        ))}
        {jobs.length === 0 && (
          <AppText color="secondary" style={[styles.free, { borderTopColor: colors.line }]}>
            {day < today ? "Vous n'avez pas travaillé ce jour." : 'Rien de prévu ce jour.'}
          </AppText>
        )}
        {next && (
          <>
            <AppText variant="h2" style={styles.next}>
              Prochain travail
            </AppText>
            <AppText variant="secondary" color="secondary" style={styles.label}>
              {formatLongDay(next.listing.startsAt)}
            </AppText>
            <AgendaRow booking={next} />
          </>
        )}
      </View>
    </>
  );
}

function Applications({ applications }: { applications: ApplicationView[] }) {
  if (applications.length === 0) {
    return (
      <AppText color="secondary" style={styles.none}>
        Pas de candidature en attente.
      </AppText>
    );
  }
  return (
    <View style={styles.gutter}>
      {applications.map(({ id, listing, price }, i) => (
        <Row
          key={id}
          first={i === 0}
          photo={listing.photos[0] ?? ''}
          title={listing.title}
          subtitle={`${formatWhen(listing.startsAt)}, ${formatDuration(listing.pricing).toLowerCase()}`}
          note="En attente de réponse"
          value={formatMoney(netForJobber(jobPrice(listing.pricing, price)))}
          onPress={() =>
            router.push({ pathname: '/jobber/listing/[id]', params: { id: listing.id } })
          }
        />
      ))}
      <AppText variant="secondary" color="secondary" style={styles.helper}>
        Les montants sont ceux que vous recevrez.
      </AppText>
    </View>
  );
}

function Past({ bookings }: { bookings: BookingView[] }) {
  const past = bookings.filter((b) => !isPlanned(b)).reverse();
  if (past.length === 0) {
    return (
      <AppText color="secondary" style={styles.none}>
        Votre premier travail terminé apparaîtra ici.
      </AppText>
    );
  }
  return (
    <View style={styles.gutter}>
      {past.map((booking, i) => (
        <Row
          key={booking.id}
          first={i === 0}
          photo={booking.listing.photos[0] ?? ''}
          title={booking.listing.title}
          subtitle={`${formatDate(booking.listing.startsAt)}, ${booking.listing.place.village}`}
          note={booking.status === 'released' ? undefined : noteOf[booking.status]}
          noteColor={booking.status === 'disputed' ? 'dangerText' : 'secondary'}
          value={net(booking)}
          onPress={() => openBooking(booking.id)}
        />
      ))}
    </View>
  );
}

function Bookings() {
  const params = useLocalSearchParams<{ tab?: Tab }>();
  const [tab, setTab] = useState<Tab>(params.tab ?? 'agenda');
  // « Voir mes candidatures » revient sur cet onglet avec une autre vue.
  const [opened, setOpened] = useState(params.tab);
  if (params.tab !== opened) {
    setOpened(params.tab);
    if (params.tab) setTab(params.tab);
  }
  const query = useList('bookings', [], load);
  return (
    <>
      <View style={styles.tabs}>
        <Segments label="Prestations" value={tab} onChange={setTab} options={tabs} />
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        <ListStates
          query={query}
          errorTitle="Impossible d'afficher les prestations"
          offlineText="Voici les prestations de votre dernière visite."
          empty={{
            title: 'Pas encore de prestation',
            body: 'Candidatez à une annonce. Votre travail et votre agenda apparaîtront ici.',
            actions: [{ title: 'Voir les annonces', onPress: () => router.navigate('/jobber') }],
          }}
        >
          {([{ applications, bookings }]) =>
            tab === 'agenda' ? (
              <Agenda bookings={bookings} />
            ) : tab === 'applications' ? (
              <Applications applications={applications} />
            ) : (
              <Past bookings={bookings} />
            )
          }
        </ListStates>
      </ScrollView>
    </>
  );
}

export default function BookingsTab() {
  return (
    <View style={styles.flex}>
      <TabHeader title="Prestations" />
      <AccountGate>
        <Bookings />
      </AccountGate>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabs: { paddingHorizontal: GUTTER, paddingTop: 8 },
  list: { paddingTop: 12, paddingBottom: TAB_BAR_SPACE },
  gutter: { paddingHorizontal: GUTTER },
  day: { paddingHorizontal: GUTTER, paddingTop: 18 },
  label: { paddingBottom: 10 },
  free: { paddingVertical: 16, borderTopWidth: 1 },
  next: { paddingTop: 14, paddingBottom: 2 },
  none: { paddingHorizontal: GUTTER, paddingVertical: 24, textAlign: 'center' },
  helper: { paddingVertical: 14 },
});
