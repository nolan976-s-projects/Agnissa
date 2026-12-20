import type { Cents, IsoDate, Pricing, Rating } from './types';

const NBSP = '\u00a0';

/** Ponctuation, guillemets, euros et heures ne passent jamais seuls à la ligne. */
export const tidy = (text: string): string =>
  text.replace(/ (?=[?!:;»€%])|(?<=«) |(?<=\d) (?=h\b)/g, NBSP);

const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];
const SHORT_MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];
/** Mayotte est en UTC+3 toute l'année, sans heure d'été. */
const MAYOTTE_OFFSET = 3 * 3_600_000;
const DAY = 86_400_000;

/** 4500 → « 45,00 € » */
export function formatMoney(cents: Cents): string {
  const abs = Math.abs(cents);
  const euros = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+$)/g, NBSP);
  return `${cents < 0 ? '−' : ''}${euros},${String(abs % 100).padStart(2, '0')}${NBSP}€`;
}

/** Prix rond sans décimales : « 15 €/h », « 90 € », sinon « 14,50 €/h ». */
export function formatPrice(cents: Cents, kind: Pricing['kind']): string {
  const amount = cents % 100 === 0 ? `${cents / 100}${NBSP}€` : formatMoney(cents);
  return kind === 'hourly' ? `${amount}/h` : amount;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Les champs de la date en heure de Mayotte, quel que soit le fuseau du téléphone. */
export function mayotteParts(date: IsoDate | Date) {
  const d = new Date(new Date(date).getTime() + MAYOTTE_OFFSET);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    hours: d.getUTCHours(),
    minutes: d.getUTCMinutes(),
  };
}

/** Construit une date à partir d'un jour et d'une heure de Mayotte. */
export const mayotteDate = (year: number, month: number, day: number, hours = 0, minutes = 0) =>
  new Date(Date.UTC(year, month, day, hours, minutes) - MAYOTTE_OFFSET);

/** « 2026-12-20 », le jour à Mayotte. */
export function dayKey(date: IsoDate | Date): string {
  const { year, month, day } = mayotteParts(date);
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Nombre de jours entre aujourd'hui et la date : 0 aujourd'hui, 1 demain, −1 hier. */
export const daysFromToday = (date: IsoDate | Date, now = new Date()): number =>
  Math.round((Date.parse(dayKey(date)) - Date.parse(dayKey(now))) / DAY);

/** « 9 h », « 9 h 30 » */
export function formatHour(date: IsoDate | Date): string {
  const { hours, minutes } = mayotteParts(date);
  return `${hours}${NBSP}h${minutes ? `${NBSP}${String(minutes).padStart(2, '0')}` : ''}`;
}

/** « 12 décembre » */
export function formatDate(date: IsoDate | Date): string {
  const { day, month } = mayotteParts(date);
  return `${day === 1 ? '1er' : day} ${MONTHS[month]}`;
}

/** « Samedi 12 décembre » */
export const formatLongDay = (date: IsoDate | Date): string =>
  `${capitalize(DAYS[mayotteParts(date).weekday])} ${formatDate(date)}`;

/** « Aujourd'hui », « Demain », « Samedi », ou « Samedi 9 janvier » au-delà d'une semaine. */
export function formatDay(date: IsoDate | Date, now = new Date()): string {
  const distance = daysFromToday(date, now);
  if (distance === 0) return "Aujourd'hui";
  if (distance === 1) return 'Demain';
  if (distance === -1) return 'Hier';
  return distance > 0 && distance < 7
    ? capitalize(DAYS[mayotteParts(date).weekday])
    : formatLongDay(date);
}

/** « Décembre 2026 » */
export function formatMonth(date: IsoDate | Date): string {
  const { month, year } = mayotteParts(date);
  return `${capitalize(MONTHS[month])} ${year}`;
}

/** « Sam » */
export const weekdayShort = (date: IsoDate | Date): string =>
  capitalize(DAYS[mayotteParts(date).weekday].slice(0, 3));

/** « Samedi à 9 h » */
export const formatWhen = (date: IsoDate | Date, now = new Date()): string =>
  `${formatDay(date, now)} à ${formatHour(date)}`;

/** La même chose au milieu d'une phrase : « samedi à 9 h ». */
export function formatWhenInline(date: IsoDate | Date, now = new Date()): string {
  const text = formatWhen(date, now);
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** « 14 h à 17 h », ou « 14 h » pour un forfait. */
export function formatSlot(startsAt: IsoDate, pricing: Pricing): string {
  if (pricing.kind === 'fixed') return formatHour(startsAt);
  const end = new Date(Date.parse(startsAt) + pricing.hours * 3_600_000);
  return `${formatHour(startsAt)} à ${formatHour(end)}`;
}

export const plural = (count: number, singular: string, many = `${singular}s`): string =>
  `${count}${NBSP}${count > 1 ? many : singular}`;

export const formatDuration = (pricing: Pricing): string =>
  pricing.kind === 'fixed' ? 'Forfait' : plural(pricing.hours, 'heure');

/** « 3 heures à 18 €/h », ou « Forfait ». `price` : prix total du travail. */
export const pricingLabel = (pricing: Pricing, price: Cents): string =>
  pricing.kind === 'fixed'
    ? 'Forfait'
    : `${formatDuration(pricing)} à ${formatPrice(Math.round(price / pricing.hours), 'hourly')}`;

/** « il y a 2 h », « hier », « il y a 3 jours » */
export function formatAgo(date: IsoDate, now = new Date()): string {
  const minutes = Math.floor((now.getTime() - Date.parse(date)) / 60_000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes}${NBSP}min`;
  const days = -daysFromToday(date, now);
  if (days === 0) return `il y a ${Math.floor(minutes / 60)}${NBSP}h`;
  return days === 1 ? 'hier' : `il y a ${days} jours`;
}

/** Heure d'un message dans la liste : « 10 h 12 » aujourd'hui, sinon « Hier » ou « 12 déc. ». */
export function formatStamp(date: IsoDate, now = new Date()): string {
  const distance = daysFromToday(date, now);
  if (distance === 0) return formatHour(date);
  if (distance === -1) return 'Hier';
  const { weekday, day, month } = mayotteParts(date);
  return distance > -7 ? capitalize(DAYS[weekday]) : `${day} ${SHORT_MONTHS[month]}`;
}

/** Temps restant : « 46 h », « 35 min ». */
export function formatTimeLeft(ms: number): string {
  const minutes = Math.max(0, Math.ceil(ms / 60_000));
  return minutes >= 60 ? `${Math.floor(minutes / 60)}${NBSP}h` : `${minutes}${NBSP}min`;
}

/** Durée d'un message vocal : « 0:12 ». */
export const formatSeconds = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Ancienneté : « 11 mois », « 2 ans », « < 1 mois ». */
export function formatTenure(since: IsoDate, now = new Date()): string {
  const months = Math.floor((now.getTime() - Date.parse(since)) / (30.44 * DAY));
  if (months < 1) return `< 1${NBSP}mois`;
  return months < 24 ? `${months}${NBSP}mois` : `${Math.floor(months / 12)}${NBSP}ans`;
}

/** Moyenne à une décimale, ou `null` sans avis. */
export const formatRating = ({ sum, count }: Rating): string | null =>
  count ? (sum / count).toFixed(1).replace('.', ',') : null;

/** « 4,8 (23 avis) » ou « Pas encore d'avis » */
export const ratingLabel = (rating: Rating): string =>
  rating.count ? `${formatRating(rating)} (${rating.count}${NBSP}avis)` : "Pas encore d'avis";

const group = (pattern: RegExp) => (digits: string) =>
  digits.replace(pattern, (_, ...groups: string[]) => groups.slice(0, 4).filter(Boolean).join(' '));
const groupPhone = group(/^(\d{4})(\d{1,2})?(\d{1,2})?(\d{1,2})?$/);
const groupSiret = group(/^(\d{3})(\d{1,3})?(\d{1,3})?(\d{1,5})?$/);

/** 0639000000 → « 0639 00 00 00 » */
export const formatPhone = (value: string): string =>
  groupPhone(value.replace(/\D/g, '').slice(0, 10));

/** 12345678900012 → « 123 456 789 00012 » */
export const formatSiret = (value: string): string =>
  groupSiret(value.replace(/\D/g, '').slice(0, 14));

export const formatIban = (value: string): string =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 27)
    .replace(/(.{4})(?=.)/g, '$1 ');

export function formatBirthDate(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

/** « de Faïza », « d'Ibrahim ». */
export const ofName = (name: string): string =>
  /^[aeiouàâéèêëîïôöùûü]/i.test(name) ? `d'${name}` : `de ${name}`;
