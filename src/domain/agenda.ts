import { dayKey } from './format';
import type { Booking } from './types';

interface Job extends Pick<Booking, 'status'> {
  listing: { startsAt: string };
}

export const isPlanned = ({ status }: Pick<Booking, 'status'>): boolean => status === 'paid';

/** Travaux d'un jour : « 2026-12-26 ». Une prestation annulée n'apparaît pas. */
export const jobsOn = <T extends Job>(jobs: T[], day: string): T[] =>
  jobs.filter((job) => job.status !== 'cancelled' && dayKey(job.listing.startsAt) === day);

/** Prochain travail prévu, à partir d'un jour. */
export const nextJob = <T extends Job>(jobs: T[], day: string): T | undefined =>
  jobs
    .filter((job) => isPlanned(job) && dayKey(job.listing.startsAt) >= day)
    .sort((a, b) => a.listing.startsAt.localeCompare(b.listing.startsAt))[0];
