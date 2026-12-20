import { canBeChosen, canBeJobber, canCancelForFree, transition } from '@/domain/booking';
import { categoryById } from '@/domain/categories';
import { normalize } from '@/domain/communes';
import { formatWhenInline } from '@/domain/format';
import type { Id, Message, Mode } from '@/domain/types';
import { JACARANDA, ME } from '@/mocks/people';
import { createSeed, type DemoDb } from '@/mocks/seed';

import { ServiceError, type Services } from '../types';
import {
  addMessage,
  addReview,
  finishBooking,
  openBooking,
  releaseBooking,
  schedule,
  startSimulation,
} from './simulation';
import { db, demoStore, newId, nowIso, update, wait } from './store';
import {
  activityOf,
  applicationView,
  availableBalance,
  bookingView,
  findBooking,
  findListing,
  findUser,
  heldForMe,
  jobberSummary,
  listingView,
  must,
  myLimit,
  myListingView,
  pendingBalance,
  personSummary,
  reviewView,
} from './views';

/** Lecture simulée : un délai, puis les données. */
async function read<T>(get: (db: DemoDb) => T): Promise<T> {
  await wait();
  return get(db());
}

/** Écriture simulée : un délai, puis la modification. */
async function write<T>(change: (draft: DemoDb) => T): Promise<T> {
  await wait();
  return update(change);
}

const me = (draft: DemoDb) => findUser(draft, ME);
const myJobber = (draft: DemoDb) =>
  must(
    draft.jobbers.find((j) => j.userId === ME),
    'Profil',
  );
const myPrestataire = (draft: DemoDb) =>
  must(
    draft.prestataires.find((p) => p.userId === ME),
    'Profil',
  );

function checkCanWork(draft: DemoDb) {
  if (!canBeJobber(me(draft))) throw new ServiceError('Une entreprise ne peut pas être jobber.');
  if (myLimit(draft) === 'reached') throw new ServiceError('Plafond de particulier atteint.');
}

const byNewest = <T extends { createdAt: string }>(a: T, b: T) =>
  b.createdAt.localeCompare(a.createdAt);
const byStart = (a: { listing: { startsAt: string } }, b: { listing: { startsAt: string } }) =>
  a.listing.startsAt.localeCompare(b.listing.startsAt);

/** Envoie un message, puis fait répondre l'autre personne et avancer la démo. */
function postMessage(draft: DemoDb, bookingId: Id, text: string, voice?: Message['voice']) {
  const booking = findBooking(draft, bookingId);
  const first = !draft.messages.some((m) => m.bookingId === bookingId && m.senderId === ME);
  addMessage(draft, bookingId, text, ME, voice);
  draft.lastRead[bookingId] = nowIso();
  if (!first || booking.status !== 'paid') return;
  const when = formatWhenInline(findListing(draft, booking.listingId).startsAt);
  schedule(draft, 1.5, { type: 'reply', bookingId, text: `C'est noté, à ${when}.` });
  if (booking.prestataireId === ME) schedule(draft, 7, { type: 'finish', bookingId });
}

/** Un avis sans commentaire compte dans la note, mais n'est pas listé. */
const reviewsOf = (d: DemoDb, id: Id, mode: Mode) =>
  d.reviews
    .filter((r) => r.subjectId === id && r.subjectMode === mode && r.comment)
    .sort(byNewest)
    .map((r) => reviewView(d, r));

export const mockServices: Services = {
  auth: {
    signIn: () => read((d) => ({ known: d.contact !== null })),
    signUp: (data) =>
      write((d) => {
        const user = me(d);
        d.contact = { phone: data.phone, email: data.email };
        user.firstName = data.firstName.trim();
        user.lastName = data.lastName.trim();
        if (data.commune !== user.place.commune) {
          user.place = { commune: data.commune, village: data.commune };
        }
        user.identity = 'unverified';
        if (data.company) {
          user.company = data.company;
          user.avatar = 'jacaranda';
          user.identity = 'verified';
          myPrestataire(d).bio =
            'Cabinet de conseil installé à Kawéni. Nous cherchons des jobbers réguliers pour nos bureaux.';
        }
      }),
    deleteAccount: async () => {
      await wait();
      // TODO(décision): que faire de l'argent disponible ou gardé quand on supprime son compte ?
      demoStore.setState({ db: createSeed() });
    },
    lookupCompany: async (siret) => {
      await wait();
      const digits = siret.replace(/\D/g, '');
      // Pour essayer une société, finir le numéro par 9.
      if (digits.endsWith('9')) {
        return { company: { ...JACARANDA, siret: digits }, isSoleTrader: false };
      }
      const { firstName, lastName, place } = me(db());
      return {
        isSoleTrader: true,
        company: {
          siret: digits,
          legalName: `${firstName} ${lastName}`,
          legalForm: 'Entrepreneur individuel (micro-entreprise)',
          address: `${place.village}, 97600 ${place.commune}`,
          activity: '81.21Z, nettoyage courant des bâtiments',
        },
      };
    },
  },

  listings: {
    search: ({ row, query }) =>
      read((d) => {
        const mine = myJobber(d).categories;
        const q = normalize(query ?? '');
        const open = d.listings
          .filter((l) => l.authorId !== ME)
          .filter((l) => l.status === 'published' || row === 'saved')
          .map((l) => listingView(d, l));
        const matches = (text: string) => normalize(text).includes(q);
        const found = q
          ? open.filter((l) =>
              [l.title, l.place.commune, l.place.village, categoryById(l.category).name].some(
                matches,
              ),
            )
          : open;
        switch (row) {
          case 'near':
            return found
              .filter((l) => l.distanceKm < 12)
              .sort((a, b) => a.distanceKm - b.distanceKm || byNewest(a, b));
          case 'field':
            return found.filter((l) => mine.includes(l.category)).sort(byNewest);
          case 'other':
            return found.filter((l) => !mine.includes(l.category)).sort(byNewest);
          case 'saved':
            return found.filter((l) => l.saved).sort(byNewest);
          default:
            return found.sort(byNewest);
        }
      }),
    get: (id) => read((d) => listingView(d, findListing(d, id))),
    mine: () =>
      read((d) =>
        d.listings
          .filter((l) => l.authorId === ME)
          .sort(byNewest)
          .map((l) => myListingView(d, l)),
      ),
    getMine: (id) => read((d) => myListingView(d, findListing(d, id))),
    publish: (draft) =>
      write((d) => {
        const id = newId('l');
        d.listings.push({
          ...draft,
          id,
          authorId: ME,
          status: 'published',
          createdAt: nowIso(),
        });
        schedule(d, 5, { type: 'applications', listingId: id });
        return id;
      }),
    setSaved: (id, saved) =>
      write((d) => {
        d.savedListings = d.savedListings.filter((x) => x !== id);
        if (saved) d.savedListings.push(id);
      }),
  },

  jobbers: {
    search: ({ query, category, commune, verifiedOnly, favoritesOnly }) =>
      read((d) => {
        const q = normalize(query ?? '');
        return d.jobbers
          .filter((j) => j.userId !== ME)
          .map((j) => jobberSummary(d, j.userId))
          .filter(
            (j) =>
              (!q || normalize(`${j.name} ${j.trade}`).includes(q)) &&
              (!category || j.categories.includes(category)) &&
              (!commune || j.place.commune === commune) &&
              (!verifiedOnly || j.identity === 'verified') &&
              (!favoritesOnly || j.favorite),
          );
      }),
    worked: () =>
      read((d) => {
        const ids = d.bookings
          .filter((b) => b.prestataireId === ME && b.status === 'released')
          .sort((a, b) => (b.releasedAt ?? '').localeCompare(a.releasedAt ?? ''))
          .map((b) => b.jobberId);
        return [...new Set(ids)].map((id) => jobberSummary(d, id));
      }),
    person: (id) =>
      read((d) => {
        const user = findUser(d, id);
        const jobber = d.jobbers.find((j) => j.userId === id);
        const summary = personSummary(d, id);
        const role = jobber ? 'jobber' : 'prestataire';
        return {
          ...summary,
          memberSince: user.memberSince,
          jobber: jobber ?? null,
          favorite: d.favorites.includes(id),
          prestataire: d.prestataires.find((p) => p.userId === id) ?? null,
          services: d.services.filter((s) => s.jobberId === id && s.online),
          listings: d.listings
            .filter((l) => l.authorId === id && l.status === 'published')
            .map((l) => listingView(d, l)),
          reviews: reviewsOf(d, id, role),
          conversationId:
            d.bookings
              .filter((b) => b.status !== 'cancelled')
              .filter((b) =>
                id === b.jobberId
                  ? b.prestataireId === ME
                  : id === b.prestataireId && b.jobberId === ME,
              )
              .sort((a, b) => b.paidAt.localeCompare(a.paidAt))[0]?.id ?? null,
        };
      }),
    setFavorite: (id, favorite) =>
      write((d) => {
        d.favorites = d.favorites.filter((x) => x !== id);
        if (favorite) d.favorites.unshift(id);
      }),
  },

  applications: {
    apply: ({ listingId, price, message }) =>
      write((d) => {
        checkCanWork(d);
        const listing = findListing(d, listingId);
        if (listing.authorId === ME) {
          throw new ServiceError('Vous ne pouvez pas candidater à votre annonce.');
        }
        if (listing.status !== 'published')
          throw new ServiceError("Cette annonce n'est plus ouverte.");
        if (d.applications.some((a) => a.listingId === listingId && a.jobberId === ME)) {
          throw new ServiceError('Vous avez déjà candidaté à cette annonce.');
        }
        const id = newId('a');
        d.applications.push({
          id,
          listingId,
          jobberId: ME,
          price,
          message: message.trim(),
          status: 'pending',
          createdAt: nowIso(),
        });
        schedule(d, 8, { type: 'choose', applicationId: id });
      }),
    mine: () =>
      read((d) =>
        d.applications
          .filter((a) => a.jobberId === ME && a.status === 'pending')
          .sort(byNewest)
          .map((a) => applicationView(d, a)),
      ),
    forListing: (listingId) =>
      read((d) =>
        d.applications
          .filter((a) => a.listingId === listingId && a.status === 'pending')
          .map((a) => applicationView(d, a)),
      ),
    get: (id) =>
      read((d) =>
        applicationView(
          d,
          must(
            d.applications.find((a) => a.id === id),
            'Candidature',
          ),
        ),
      ),
  },

  bookings: {
    list: (role) =>
      read((d) =>
        d.bookings
          .filter((b) => (role === 'jobber' ? b.jobberId : b.prestataireId) === ME)
          .map((b) => bookingView(d, b))
          .sort(byStart),
      ),
    get: (id) => read((d) => bookingView(d, findBooking(d, id))),
    pay: (applicationId) =>
      write((d) => {
        const application = must(
          d.applications.find((a) => a.id === applicationId),
          'Candidature',
        );
        const listing = findListing(d, application.listingId);
        if (listing.status !== 'published') throw new ServiceError('Cette annonce est déjà payée.');
        if (!canBeChosen(findUser(d, application.jobberId).identity)) {
          throw new ServiceError("L'identité de ce jobber doit d'abord être vérifiée.");
        }
        const id = openBooking(d, applicationId);
        const { name } = personSummary(d, application.jobberId);
        addMessage(
          d,
          id,
          `Vous avez choisi ${name} et payé. Le lieu exact et vos repères lui sont maintenant visibles.`,
        );
        addMessage(
          d,
          id,
          `Bonjour et merci. Je serai là ${formatWhenInline(listing.startsAt)}.`,
          application.jobberId,
        );
        return id;
      }),
    markDone: (id) =>
      write((d) => {
        finishBooking(d, id);
        schedule(d, 8, { type: 'validate', bookingId: id });
      }),
    validate: (id) => write((d) => releaseBooking(d, id)),
    dispute: (id, dispute) =>
      write((d) => {
        const next = transition(findBooking(d, id), 'disputed', nowIso());
        d.bookings = d.bookings.map((b) => (b.id === id ? { ...next, dispute } : b));
        addMessage(d, id, 'Vous avez signalé un problème. Votre argent reste gardé.');
      }),
    cancel: (id) =>
      write((d) => {
        const booking = findBooking(d, id);
        const listing = findListing(d, booking.listingId);
        // TODO(décision): annulation à moins de 24 h et annulation par le jobber. Refusées ici.
        if (booking.prestataireId !== ME || !canCancelForFree(listing.startsAt, new Date())) {
          throw new ServiceError("L'annulation gratuite n'est plus possible.");
        }
        const next = transition(booking, 'cancelled', nowIso());
        d.bookings = d.bookings.map((b) => (b.id === id ? next : b));
        listing.status = 'closed';
        addMessage(d, id, 'Vous avez annulé la prestation. Vous êtes remboursé en totalité.');
      }),
    review: (id, { rating, comment }) =>
      write((d) => {
        const booking = findBooking(d, id);
        if (booking.status !== 'released') {
          throw new ServiceError('Vous pourrez laisser un avis après la validation.');
        }
        if (d.reviews.some((r) => r.bookingId === id && r.authorId === ME)) {
          throw new ServiceError('Vous avez déjà laissé un avis.');
        }
        addReview(d, booking, ME, rating, comment.trim());
      }),
  },

  messages: {
    conversations: (role) =>
      read((d) =>
        d.bookings
          .filter((b) => (role === 'jobber' ? b.jobberId : b.prestataireId) === ME)
          .flatMap((b) => {
            const all = d.messages.filter((m) => m.bookingId === b.id);
            const last = all.at(-1);
            if (!last) return [];
            const read = d.lastRead[b.id] ?? '';
            const unread = all.some((m) => m.senderId && m.senderId !== ME && m.createdAt > read);
            return [{ booking: bookingView(d, b), last, unread }];
          })
          .sort((a, b) => byNewest(a.last, b.last)),
      ),
    list: (bookingId) => read((d) => d.messages.filter((m) => m.bookingId === bookingId)),
    // Un message part tout de suite : pas de délai simulé, pour que la bulle suive le doigt.
    sendText: async (bookingId, text) => update((d) => postMessage(d, bookingId, text.trim())),
    sendVoice: async (bookingId, voice) => update((d) => postMessage(d, bookingId, '', voice)),
    markRead: async (bookingId) => {
      const last = db()
        .messages.filter((m) => m.bookingId === bookingId)
        .at(-1);
      if (last && (db().lastRead[bookingId] ?? '') < last.createdAt) {
        update((d) => {
          d.lastRead[bookingId] = nowIso();
        });
      }
    },
  },

  offers: {
    mine: () => read((d) => d.services.filter((s) => s.jobberId === ME)),
    save: ({ id, ...offer }) =>
      write((d) => {
        const existing = d.services.find((s) => s.id === id && s.jobberId === ME);
        if (existing) {
          Object.assign(existing, offer);
          return;
        }
        checkCanWork(d);
        d.services.unshift({ ...offer, id: newId('s'), jobberId: ME, online: true });
      }),
    setOnline: async (id, online) =>
      update((d) => {
        // Remettre en ligne revient à publier : le plafond s'applique aussi.
        if (online) checkCanWork(d);
        const service = d.services.find((s) => s.id === id && s.jobberId === ME);
        if (service) service.online = online;
      }),
  },

  wallet: {
    get: () =>
      read((d) => ({
        available: availableBalance(d),
        pending: pendingBalance(d),
        pendingBookings: heldForMe(d).map((b) => bookingView(d, b)),
        transactions: [...d.transactions].sort(byNewest),
        activity: activityOf(d),
        limit: myLimit(d),
        pro: myJobber(d).pro,
        identity: me(d).identity,
        ibanEnd: d.iban.slice(-4),
      })),
    withdraw: (amount) =>
      write((d) => {
        if (me(d).identity !== 'verified') {
          throw new ServiceError('Vérifiez votre identité pour recevoir votre argent.');
        }
        if (!Number.isInteger(amount) || amount <= 0 || amount > availableBalance(d)) {
          throw new ServiceError('Ce montant dépasse votre argent disponible.');
        }
        d.transactions.push({
          id: newId('w'),
          userId: ME,
          kind: 'withdrawal',
          label: 'Retrait en cours',
          amount: -amount,
          createdAt: nowIso(),
        });
      }),
  },

  profile: {
    account: () =>
      read((d) => ({
        user: me(d),
        jobber: myJobber(d),
        prestataire: myPrestataire(d),
        phone: d.contact?.phone ?? '',
        email: d.contact?.email ?? '',
      })),
    reviews: (mode) => read((d) => reviewsOf(d, ME, mode)),
    updateUser: async (patch) => update((d) => void Object.assign(me(d), patch)),
    updateJobber: async (patch) => update((d) => void Object.assign(myJobber(d), patch)),
    updatePrestataire: async (patch) => update((d) => void Object.assign(myPrestataire(d), patch)),
    submitIdentity: () =>
      write((d) => {
        me(d).identity = 'pending';
        schedule(d, 6, { type: 'identity' });
      }),
    submitPro: ({ iban }) =>
      write((d) => {
        if (me(d).identity !== 'verified') {
          throw new ServiceError("Faites d'abord vérifier votre identité.");
        }
        myJobber(d).pro = 'pending';
        d.iban = iban.replace(/\s/g, '');
        schedule(d, 6, { type: 'pro' });
      }),
  },

  notifications: {
    list: (mode) => read((d) => d.notifications.filter((n) => n.mode === mode).sort(byNewest)),
    markAllRead: async (mode) => {
      if (!db().notifications.some((n) => n.mode === mode && !n.read)) return;
      update((d) => {
        for (const n of d.notifications) if (n.mode === mode) n.read = true;
      });
    },
  },

  demo: {
    reset: async () => {
      const { contact } = db();
      // On garde le compte créé, pour ne pas refaire l'inscription.
      demoStore.setState({ db: { ...createSeed(), contact } });
    },
    setActivity: (activity) => update((d) => void (d.activity = activity)),
    setIdentity: (identity) => update((d) => void (me(d).identity = identity)),
    setPro: (pro) => update((d) => void (myJobber(d).pro = pro)),
  },

  subscribe: (listener) => demoStore.subscribe(listener),
  ready: async () => {
    const { persist } = demoStore as unknown as {
      persist: { hasHydrated(): boolean; rehydrate(): Promise<void> | void };
    };
    if (!persist.hasHydrated()) await persist.rehydrate();
    startSimulation();
  },
};
