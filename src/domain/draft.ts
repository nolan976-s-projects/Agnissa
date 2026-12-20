import type { ListingDraft } from '@/services';

import { categoryById } from './categories';
import { mayotteDate } from './format';
import type { Answer, CategoryId, GeoPoint, ImageRef, Pricing } from './types';

/** Annonce en cours d'écriture. */
export interface Draft {
  category: CategoryId | null;
  title: string;
  details: string;
  photos: ImageRef[];
  answers: Record<string, string[]>;
  /** Jour à Mayotte, « 2026-12-20 ». */
  day: string | null;
  hours: number;
  minutes: number;
  commune: string;
  village: string;
  point: GeoPoint | null;
  landmarks: string;
  pricing: Pricing;
}

export const MAX_PHOTOS = 6;
export const MAX_HOURS = 12;

export const emptyDraft: Draft = {
  category: null,
  title: '',
  details: '',
  photos: [],
  answers: {},
  day: null,
  hours: 9,
  minutes: 0,
  commune: '',
  village: '',
  point: null,
  landmarks: '',
  pricing: { kind: 'hourly', hours: 2 },
};

export function draftStart({ day, hours, minutes }: Draft): Date | null {
  if (!day) return null;
  const [year, month, date] = day.split('-').map(Number);
  return mayotteDate(year, month - 1, date, hours, minutes);
}

/** Réponses dans l'ordre des questions de la catégorie. */
export const draftAnswers = ({ category, answers }: Draft): Answer[] =>
  category
    ? categoryById(category)
        .questions.map(({ name }) => ({ name, values: answers[name] ?? [] }))
        .filter(({ values }) => values.length > 0)
    : [];

/** Ce qui manque à une étape, dit sur le bouton. `null` si l'étape est complète. */
export function missingIn(step: number, draft: Draft, now = new Date()): string | null {
  switch (step) {
    case 1:
      return draft.category ? null : 'Choisissez un service';
    case 2:
      return draft.title.trim() ? null : 'Donnez un titre';
    case 3: {
      const start = draftStart(draft);
      if (!start) return 'Choisissez un jour';
      return start > now ? null : 'Choisissez une heure à venir';
    }
    case 4:
      if (!draft.commune) return 'Choisissez une commune';
      if (!draft.village) return 'Choisissez un village';
      return draft.point ? null : 'Placez le point';
    default:
      return null;
  }
}

/** Annonce prête à publier, ou `null` s'il manque quelque chose. */
export function toListingDraft(draft: Draft, invitedJobberId?: string): ListingDraft | null {
  const start = draftStart(draft);
  if (!draft.category || !start || !draft.point || !draft.title.trim()) return null;
  return {
    category: draft.category,
    title: draft.title.trim(),
    details: draft.details.trim(),
    photos: draft.photos,
    answers: draftAnswers(draft),
    startsAt: start.toISOString(),
    pricing: draft.pricing,
    place: { commune: draft.commune, village: draft.village },
    exact: { point: draft.point, landmarks: draft.landmarks.trim() },
    invitedJobberId,
  };
}
