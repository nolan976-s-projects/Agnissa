import { z } from 'zod';

/** Accepte 0639 00 00 00 et les formes +262 / 00262. */
export const isPhone = (value: string): boolean =>
  /^(0|262|00262)?[1-9]\d{8}$/.test(value.replace(/\D/g, ''));

export const isSiret = (value: string): boolean => /^\d{14}$/.test(value.replace(/\D/g, ''));

export const isIban = (value: string): boolean =>
  /^FR\d{2}[A-Z0-9]{23}$/.test(value.replace(/\s/g, '').toUpperCase());

/** JJ/MM/AAAA, pour un jour qui existe et une personne majeure. */
export function isAdultBirthDate(value: string, now = new Date()): boolean {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return false;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const exists = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return exists && year > 1900 && Date.UTC(year + 18, month - 1, day) <= now.getTime();
}

export const signUpSchema = z.object({
  firstName: z.string().trim().min(1, 'Indiquez votre prénom'),
  lastName: z.string().trim().min(1, 'Indiquez votre nom'),
  commune: z.string().min(1, 'Choisissez votre commune'),
  phone: z.string().refine(isPhone, 'Il faut 10 chiffres, par exemple 0639 00 00 00'),
  email: z.email("Vérifiez l'adresse, par exemple prenom@exemple.fr"),
  accepted: z.boolean().refine(Boolean, 'Acceptez les conditions'),
});

export type SignUpForm = z.infer<typeof signUpSchema>;
