import type { Booking, BookingStatus, IdentityStatus, IsoDate, User } from './types';

const HOUR = 3_600_000;
export const AUTO_VALIDATION_HOURS = 48;
export const FREE_CANCELLATION_HOURS = 24;

const transitions: Record<BookingStatus, BookingStatus[]> = {
  paid: ['done', 'cancelled'],
  done: ['validated', 'disputed'],
  // TODO(décision): issue d'un problème signalé (versement, remboursement, partage) pas encore définie.
  disputed: [],
  validated: ['released'],
  released: [],
  cancelled: [],
};

export const canTransition = (from: BookingStatus, to: BookingStatus): boolean =>
  transitions[from].includes(to);

/** Renvoie la prestation dans son nouvel état, ou lève une erreur si le passage est interdit. */
export function transition(booking: Booking, to: BookingStatus, at: IsoDate): Booking {
  if (!canTransition(booking.status, to)) {
    throw new Error(`Passage interdit : ${booking.status} vers ${to}`);
  }
  return {
    ...booking,
    status: to,
    ...(to === 'done' && { doneAt: at }),
    ...(to === 'released' && { releasedAt: at }),
  };
}

/** Moment de la validation automatique, ou `null` si elle ne s'applique pas. */
export function autoValidationAt(booking: Pick<Booking, 'status' | 'doneAt'>): Date | null {
  if (booking.status !== 'done' || !booking.doneAt) return null;
  return new Date(Date.parse(booking.doneAt) + AUTO_VALIDATION_HOURS * HOUR);
}

/** Temps restant avant la validation automatique, en millisecondes. */
export function validationTimeLeft(booking: Pick<Booking, 'status' | 'doneAt'>, now: Date): number {
  const deadline = autoValidationAt(booking);
  return deadline ? Math.max(0, deadline.getTime() - now.getTime()) : 0;
}

export const freeCancellationUntil = (startsAt: IsoDate): Date =>
  new Date(Date.parse(startsAt) - FREE_CANCELLATION_HOURS * HOUR);

// TODO(décision): annulation tardive par le prestataire et annulation par le jobber.
export const canCancelForFree = (startsAt: IsoDate, now: Date): boolean =>
  now.getTime() <= freeCancellationUntil(startsAt).getTime();

/** Un jobber doit avoir une identité vérifiée pour être choisi et payé. */
export const canBeChosen = (identity: IdentityStatus): boolean => identity === 'verified';

/** Une entreprise ne peut jamais passer en mode jobber. */
export const canBeJobber = (user: Pick<User, 'company'>): boolean => !user.company;

/** L'argent est gardé par Agnissa tant que la prestation n'est ni versée ni annulée. */
export const isMoneyHeld = (status: BookingStatus): boolean =>
  ['paid', 'done', 'disputed', 'validated'].includes(status);
