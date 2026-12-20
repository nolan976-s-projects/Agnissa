import { normalize } from './communes';
import type { Company, User } from './types';
import { isAdultBirthDate, isIban } from './validation';

/** Dossier pour passer en professionnel, tel qu'il est rempli étape par étape. */
export interface ProDraft {
  siret: string;
  lastName: string;
  firstName: string;
  birthDate: string;
  registration?: string;
  insurance?: string;
  iban: string;
}

export const PRO_STEPS = 6;

export const emptyProDraft: ProDraft = {
  siret: '',
  lastName: '',
  firstName: '',
  birthDate: '',
  iban: '',
};

const same = (a: string, b: string) => normalize(a.trim()) === normalize(b.trim());

/** Le dirigeant doit être la personne dont l'identité est vérifiée sur ce compte. */
export const isVerifiedPerson = (
  draft: Pick<ProDraft, 'firstName' | 'lastName'>,
  user: Pick<User, 'firstName' | 'lastName'>,
): boolean => same(draft.lastName, user.lastName) && same(draft.firstName, user.firstName);

/** Ce qui manque à une étape. Sert de texte au bouton inactif. `null` si tout est bon. */
export function missingForPro(
  step: number,
  draft: ProDraft,
  user: Pick<User, 'firstName' | 'lastName'>,
  found: { company: Company; isSoleTrader: boolean } | undefined,
): string | null {
  switch (step) {
    case 2:
      if (!found) return 'Indiquez votre SIRET';
      return found.isSoleTrader ? null : 'Société non acceptée';
    case 3:
      if (!draft.lastName.trim() || !draft.firstName.trim()) return 'Indiquez le dirigeant';
      if (!isVerifiedPerson(draft, user)) return 'Dirigeant différent du compte';
      return isAdultBirthDate(draft.birthDate) ? null : 'Indiquez la date de naissance';
    case 4:
      return draft.registration ? null : "Ajoutez l'extrait";
    case 5:
      return isIban(draft.iban) ? null : 'Indiquez votre IBAN';
    default:
      return null;
  }
}
