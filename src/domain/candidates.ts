import { jobPrice } from './fees';
import type { Cents, IsoDate, Pricing, Rating } from './types';

export const SORTS = {
  rating: 'Les mieux notés',
  price: 'Les moins chers',
  recent: 'Les plus récents',
} as const;

export type Sort = keyof typeof SORTS;

interface Candidate {
  price: Cents;
  createdAt: IsoDate;
  listing: { pricing: Pricing };
  jobber: { rating: Rating };
}

const average = ({ sum, count }: Rating) => (count ? sum / count : 0);

export function sortApplications<T extends Candidate>(applications: T[], sort: Sort): T[] {
  const byRecent = (a: T, b: T) => b.createdAt.localeCompare(a.createdAt);
  const order = {
    // À note égale, le plus d'avis d'abord.
    rating: (a: T, b: T) =>
      average(b.jobber.rating) - average(a.jobber.rating) ||
      b.jobber.rating.count - a.jobber.rating.count ||
      byRecent(a, b),
    price: (a: T, b: T) =>
      jobPrice(a.listing.pricing, a.price) - jobPrice(b.listing.pricing, b.price),
    recent: byRecent,
  }[sort];
  return [...applications].sort(order);
}
