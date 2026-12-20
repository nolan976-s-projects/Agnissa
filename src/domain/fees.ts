import type { Cents, Pricing } from './types';

export const PRESTATAIRE_FEE_PERCENT = 10;
export const JOBBER_FEE_PERCENT = 5;

/** Chaque frais est arrondi au centime le plus proche. */
const percentOf = (amount: Cents, percent: number): Cents => Math.round((amount * percent) / 100);

/** Prix du jobber (P) : taux multiplié par les heures, ou forfait. */
export const jobPrice = (pricing: Pricing, price: Cents): Cents =>
  pricing.kind === 'hourly' ? price * pricing.hours : price;

export const prestataireFee = (price: Cents): Cents => percentOf(price, PRESTATAIRE_FEE_PERCENT);
export const jobberFee = (price: Cents): Cents => percentOf(price, JOBBER_FEE_PERCENT);

/** Ce que paie le prestataire : P + 10 %. */
export const totalToPay = (price: Cents): Cents => price + prestataireFee(price);
/** Ce que reçoit le jobber : P − 5 %. */
export const netForJobber = (price: Cents): Cents => price - jobberFee(price);
