import { autoValidationAt, canBeChosen, transition } from '@/domain/booking';
import { jobPrice, netForJobber } from '@/domain/fees';
import { formatMoney, formatWhenInline } from '@/domain/format';
import type { AppNotification, Booking, Mode, NotificationTarget } from '@/domain/types';
import { ME } from '@/mocks/people';
import type { DemoDb, DemoEvent } from '@/mocks/seed';

import { db, demoStore, newId, nowIso, update } from './store';
import { findBooking, findListing, findUser, personSummary } from './views';

/**
 * Joue le rôle des autres personnes et de l'équipe Agnissa, pour parcourir la démo seul.
 * Les évènements sont enregistrés : ils reprennent si l'app est fermée entre-temps.
 */
type EventInput = DemoEvent extends infer E
  ? E extends DemoEvent
    ? Omit<E, 'id' | 'at'>
    : never
  : never;

export function schedule(draft: DemoDb, seconds: number, event: EventInput) {
  const at = new Date(Date.now() + seconds * 1000).toISOString();
  draft.events.push({ ...event, id: newId('e'), at } as DemoEvent);
}

export function notify(
  draft: DemoDb,
  mode: Mode,
  title: string,
  body: string,
  target: NotificationTarget,
) {
  const notification: AppNotification = {
    id: newId('n'),
    mode,
    title,
    body,
    target,
    createdAt: nowIso(),
    read: false,
  };
  draft.notifications.unshift(notification);
}

export function addMessage(
  draft: DemoDb,
  bookingId: string,
  text: string,
  senderId?: string,
  voice?: { uri: string | null; seconds: number },
) {
  draft.messages.push({
    id: newId('m'),
    bookingId,
    kind: !senderId ? 'system' : voice ? 'voice' : 'text',
    text,
    createdAt: nowIso(),
    ...(senderId && { senderId }),
    ...(voice && { voice }),
  });
}

function setBooking(draft: DemoDb, next: Booking) {
  draft.bookings = draft.bookings.map((b) => (b.id === next.id ? next : b));
}

/** Candidature acceptée et payée : la prestation et la conversation s'ouvrent. */
export function openBooking(draft: DemoDb, applicationId: string): string {
  const application = draft.applications.find((a) => a.id === applicationId);
  if (!application) throw new Error('Candidature introuvable');
  const listing = findListing(draft, application.listingId);
  listing.status = 'booked';
  for (const other of draft.applications.filter((a) => a.listingId === listing.id)) {
    other.status = other.id === applicationId ? 'accepted' : 'declined';
  }
  const id = newId('b');
  draft.bookings.push({
    id,
    listingId: listing.id,
    jobberId: application.jobberId,
    prestataireId: listing.authorId,
    price: jobPrice(listing.pricing, application.price),
    status: 'paid',
    paidAt: nowIso(),
  });
  return id;
}

export function finishBooking(draft: DemoDb, id: string) {
  const booking = transition(findBooking(draft, id), 'done', nowIso());
  setBooking(draft, booking);
  addMessage(draft, id, 'Travail terminé. Il reste 48 h pour valider.');
  return booking;
}

/** Validation puis versement immédiat : l'argent arrive dans le portefeuille du jobber. */
export function releaseBooking(draft: DemoDb, id: string, automatic = false) {
  const at = nowIso();
  const booking = transition(transition(findBooking(draft, id), 'validated', at), 'released', at);
  setBooking(draft, booking);
  const listing = findListing(draft, booking.listingId);
  listing.status = 'closed';
  const jobber = draft.jobbers.find((j) => j.userId === booking.jobberId);
  if (jobber) jobber.completedJobs += 1;
  addMessage(
    draft,
    id,
    automatic
      ? 'Travail validé automatiquement après 48 h. L’argent est versé.'
      : 'Travail validé. L’argent est versé.',
  );
  if (booking.jobberId === ME) {
    const net = netForJobber(booking.price);
    draft.transactions.push({
      id: newId('t'),
      userId: ME,
      kind: 'earning',
      label: listing.title,
      amount: net,
      bookingId: id,
      createdAt: at,
    });
    notify(draft, 'jobber', `${formatMoney(net)} dans votre portefeuille`, listing.title, {
      screen: 'wallet',
    });
  } else if (automatic) {
    notify(draft, 'prestataire', 'Travail validé automatiquement', listing.title, {
      screen: 'booking',
      id,
    });
  }
}

const candidates = [
  { jobberId: 'faiza', message: 'Je viens avec mon matériel. Je peux aussi revenir chaque mois.' },
  { jobberId: 'ansoir', message: 'Je suis disponible à cette heure, sans problème.' },
  { jobberId: 'anli', message: 'Je peux commencer plus tôt si besoin.' },
  { jobberId: 'soilihi', message: 'Je suis libre toute la matinée.' },
];

function run(draft: DemoDb, event: DemoEvent) {
  switch (event.type) {
    case 'applications': {
      const listing = findListing(draft, event.listingId);
      if (listing.status !== 'published') return;
      const invited = listing.invitedJobberId;
      const list = [
        ...(invited
          ? [{ jobberId: invited, message: 'Merci pour votre proposition, je suis libre.' }]
          : []),
        ...candidates.filter((c) => c.jobberId !== invited).slice(0, invited ? 1 : 3),
      ];
      for (const { jobberId, message } of list) {
        const rate = draft.jobbers.find((j) => j.userId === jobberId)!.hourlyRate;
        draft.applications.push({
          id: newId('a'),
          listingId: listing.id,
          jobberId,
          // Au forfait, on propose l'équivalent de trois heures.
          price: listing.pricing.kind === 'hourly' ? rate : rate * 3,
          message,
          status: 'pending',
          createdAt: nowIso(),
        });
      }
      notify(draft, 'prestataire', `${list.length} candidats pour votre annonce`, listing.title, {
        screen: 'candidates',
        id: listing.id,
      });
      return;
    }
    case 'choose': {
      const application = draft.applications.find((a) => a.id === event.applicationId);
      if (!application || application.status !== 'pending') return;
      // Sans identité vérifiée, on ne peut pas être choisi : le prestataire attend.
      if (!canBeChosen(findUser(draft, ME).identity)) {
        schedule(draft, 8, { type: 'choose', applicationId: event.applicationId });
        return;
      }
      const listing = findListing(draft, application.listingId);
      listing.exact.landmarks ||= 'Portail vert, à côté de l’école';
      const id = openBooking(draft, application.id);
      const { name } = personSummary(draft, listing.authorId);
      const when = formatWhenInline(listing.startsAt);
      addMessage(
        draft,
        id,
        `${name} vous a choisi et a payé. Le lieu exact et les repères sont maintenant visibles.`,
      );
      addMessage(draft, id, `Bonjour, merci d'avance. À ${when}.`, listing.authorId);
      notify(draft, 'jobber', `${name} a payé`, 'Vous pouvez maintenant discuter.', {
        screen: 'conversation',
        id,
      });
      notify(draft, 'jobber', `${name} vous a choisi`, `${listing.title}, ${when}`, {
        screen: 'booking',
        id,
      });
      return;
    }
    case 'reply': {
      const booking = findBooking(draft, event.bookingId);
      const other = booking.jobberId === ME ? booking.prestataireId : booking.jobberId;
      addMessage(draft, booking.id, event.text, other);
      return;
    }
    case 'finish': {
      const booking = findBooking(draft, event.bookingId);
      if (booking.status !== 'paid') return;
      addMessage(draft, booking.id, 'Démo : on avance au jour du travail.');
      addMessage(draft, booking.id, 'Je viens de finir, tout est propre.', booking.jobberId);
      finishBooking(draft, booking.id);
      const { name } = personSummary(draft, booking.jobberId);
      const { title } = findListing(draft, booking.listingId);
      notify(draft, 'prestataire', `${name} a terminé`, `${title}. Validez le travail.`, {
        screen: 'validate',
        id: booking.id,
      });
      return;
    }
    case 'validate': {
      const booking = findBooking(draft, event.bookingId);
      if (booking.status !== 'done') return;
      releaseBooking(draft, booking.id);
      const comment = 'Très bon travail, merci.';
      addReview(draft, booking, booking.prestataireId, 5, comment);
      return;
    }
    case 'identity':
      if (findUser(draft, ME).identity !== 'pending') return;
      findUser(draft, ME).identity = 'verified';
      for (const mode of ['jobber', 'prestataire'] as const) {
        notify(draft, mode, 'Identité vérifiée', 'Vous pouvez être choisi et payé.', {
          screen: 'profile',
        });
      }
      return;
    case 'pro': {
      const jobber = draft.jobbers.find((j) => j.userId === ME)!;
      if (jobber.pro !== 'pending') return;
      jobber.pro = 'approved';
      draft.activity = 'normal';
      notify(draft, 'jobber', 'Compte pro validé', 'Vous n’avez plus de plafond.', {
        screen: 'profile',
      });
    }
  }
}

export function addReview(
  draft: DemoDb,
  booking: Booking,
  authorId: string,
  rating: number,
  comment: string,
) {
  const subjectIsJobber = authorId === booking.prestataireId;
  const subjectId = subjectIsJobber ? booking.jobberId : booking.prestataireId;
  draft.reviews.push({
    id: newId('r'),
    bookingId: booking.id,
    authorId,
    subjectId,
    subjectMode: subjectIsJobber ? 'jobber' : 'prestataire',
    rating,
    comment,
    createdAt: nowIso(),
  });
  const profile = subjectIsJobber
    ? draft.jobbers.find((j) => j.userId === subjectId)
    : draft.prestataires.find((p) => p.userId === subjectId);
  if (profile) {
    profile.rating = { sum: profile.rating.sum + rating, count: profile.rating.count + 1 };
  }
}

/** Joue les évènements arrivés à échéance, puis les validations automatiques à 48 h. */
export function runDue(now = new Date()) {
  const isDue = (at: string | Date) => new Date(at).getTime() <= now.getTime();
  const due = db().events.filter((e) => isDue(e.at));
  const expired = db().bookings.filter((b) => {
    const deadline = autoValidationAt(b);
    return deadline && isDue(deadline);
  });
  if (!due.length && !expired.length) return;
  update((draft) => {
    draft.events = draft.events.filter((e) => !due.some((d) => d.id === e.id));
    due.forEach((event) => run(draft, event));
    expired.forEach((b) => releaseBooking(draft, b.id, true));
  });
}

let timer: ReturnType<typeof setTimeout> | undefined;

/** Programme un réveil pour le prochain évènement. */
export function startSimulation() {
  const plan = () => {
    clearTimeout(timer);
    const next = Math.min(...db().events.map((e) => Date.parse(e.at)));
    if (Number.isFinite(next)) timer = setTimeout(runDue, Math.max(0, next - Date.now()) + 20);
  };
  runDue();
  plan();
  return demoStore.subscribe(plan);
}
