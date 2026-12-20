import { communeDistanceKm } from '@/domain/communes';
import { isMoneyHeld } from '@/domain/booking';
import { netForJobber } from '@/domain/fees';
import { dayKey } from '@/domain/format';
import { limitState, PARTICULIER_MAX_12M_CENTS, type Activity } from '@/domain/limits';
import type { Application, Booking, Id, Listing, Mode, Review } from '@/domain/types';
import { ME } from '@/mocks/people';
import type { DemoDb } from '@/mocks/seed';

import {
  ServiceError,
  type ApplicationView,
  type BookingView,
  type JobberSummary,
  type ListingView,
  type MyListingView,
  type PersonSummary,
  type ReviewView,
} from '../types';

export function must<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new ServiceError(`${what} introuvable.`);
  return value;
}

export const findUser = (db: DemoDb, id: Id) =>
  must(
    db.users.find((u) => u.id === id),
    'Profil',
  );
export const findListing = (db: DemoDb, id: Id) =>
  must(
    db.listings.find((l) => l.id === id),
    'Annonce',
  );
export const findBooking = (db: DemoDb, id: Id) =>
  must(
    db.bookings.find((b) => b.id === id),
    'Prestation',
  );

export function personSummary(db: DemoDb, id: Id, as?: Mode): PersonSummary {
  const user = findUser(db, id);
  const jobber = db.jobbers.find((j) => j.userId === id);
  const prestataire = db.prestataires.find((p) => p.userId === id);
  const role = as ?? (jobber ? 'jobber' : 'prestataire');
  return {
    id,
    name: user.company?.legalName ?? user.firstName,
    avatar: user.avatar,
    place: user.place,
    rating: (role === 'jobber' ? jobber?.rating : prestataire?.rating) ?? { sum: 0, count: 0 },
    identity: user.identity,
    isPro: role === 'jobber' && jobber?.pro === 'approved',
    isCompany: Boolean(user.company),
  };
}

export function jobberSummary(db: DemoDb, id: Id): JobberSummary {
  const profile = must(
    db.jobbers.find((j) => j.userId === id),
    'Jobber',
  );
  return {
    ...personSummary(db, id, 'jobber'),
    portrait: profile.portrait,
    trade: profile.trade,
    categories: profile.categories,
    hourlyRate: profile.hourlyRate,
    availability: profile.availability,
    completedJobs: profile.completedJobs,
    favorite: db.favorites.includes(id),
  };
}

/** Retire le lieu exact : avant le paiement, on ne voit que la commune et le village. */
export function listingView(db: DemoDb, { exact: _hidden, ...listing }: Listing): ListingView {
  return {
    ...listing,
    author: personSummary(db, listing.authorId, 'prestataire'),
    saved: db.savedListings.includes(listing.id),
    applied: db.applications.some((a) => a.listingId === listing.id && a.jobberId === ME),
    distanceKm: communeDistanceKm(findUser(db, ME).place.commune, listing.place.commune),
  };
}

export const applicationView = (db: DemoDb, application: Application): ApplicationView => ({
  ...application,
  listing: listingView(db, findListing(db, application.listingId)),
  jobber: jobberSummary(db, application.jobberId),
});

export function bookingView(db: DemoDb, booking: Booking): BookingView {
  const jobber = personSummary(db, booking.jobberId, 'jobber');
  const prestataire = personSummary(db, booking.prestataireId, 'prestataire');
  const role: Mode = booking.jobberId === ME ? 'jobber' : 'prestataire';
  return {
    ...booking,
    listing: findListing(db, booking.listingId),
    jobber,
    prestataire,
    role,
    other: role === 'jobber' ? prestataire : jobber,
    myReview: db.reviews.find((r) => r.bookingId === booking.id && r.authorId === ME) ?? null,
  };
}

export function myListingView(db: DemoDb, listing: Listing): MyListingView {
  const booking = db.bookings.find((b) => b.listingId === listing.id);
  return {
    listing,
    applicants: db.applications
      .filter((a) => a.listingId === listing.id && a.status === 'pending')
      .map((a) => {
        const { id, name, avatar } = personSummary(db, a.jobberId, 'jobber');
        return { id, name, avatar };
      }),
    booking: booking ? bookingView(db, booking) : null,
  };
}

export function reviewView(db: DemoDb, review: Review): ReviewView {
  const { id, name, avatar } = personSummary(db, review.authorId);
  return { ...review, author: { id, name, avatar } };
}

const YEAR = 365 * 86_400_000;

/** Activité du jobber connecté, calculée à partir des versements et des prestations. */
// TODO(décision): le plafond porte-t-il sur le prix (P) ou sur le net ? On compte ici le net versé.
export function activityOf(db: DemoDb, now = new Date()): Activity {
  const month = dayKey(now).slice(0, 7);
  const earned = db.transactions
    .filter((t) => t.kind === 'earning' && now.getTime() - Date.parse(t.createdAt) < YEAR)
    .reduce((sum, t) => sum + t.amount, 0);
  const jobs = db.bookings.filter(
    (b) =>
      b.jobberId === ME &&
      b.status !== 'cancelled' &&
      dayKey(findListing(db, b.listingId).startsAt).startsWith(month),
  ).length;
  // Galerie des états : on avance artificiellement la jauge.
  const forced = { normal: 0, warning: 0.84, reached: 1 }[db.activity];
  return {
    earned12m: Math.max(earned, Math.round(PARTICULIER_MAX_12M_CENTS * forced)),
    jobsThisMonth: jobs,
  };
}

export const myLimit = (db: DemoDb) =>
  limitState(
    activityOf(db),
    must(
      db.jobbers.find((j) => j.userId === ME),
      'Profil',
    ).pro,
  );

export const availableBalance = (db: DemoDb) =>
  db.transactions.reduce((sum, t) => sum + t.amount, 0);

export const heldForMe = (db: DemoDb) =>
  db.bookings.filter((b) => b.jobberId === ME && isMoneyHeld(b.status));

export const pendingBalance = (db: DemoDb) =>
  heldForMe(db).reduce((sum, b) => sum + netForJobber(b.price), 0);
