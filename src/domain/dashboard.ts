import type { Booking, Review } from './types';

interface BookingItem extends Pick<Booking, 'status'> {
  listing: { startsAt: string };
  myReview: Review | null;
}

/** Trie les prestations d'un prestataire pour son accueil. */
export function dashboardOf<T extends BookingItem>(bookings: T[]) {
  return {
    toValidate: bookings.filter((b) => b.status === 'done'),
    toReview: bookings.filter((b) => b.status === 'released' && !b.myReview),
    upcoming: bookings
      .filter((b) => b.status === 'paid')
      .sort((a, b) => a.listing.startsAt.localeCompare(b.listing.startsAt)),
  };
}
