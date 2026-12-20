import { mockServices } from './mock';
import type { Services } from './types';

/** Seul point d'accès aux données. Pour brancher Supabase, remplacer `mockServices` ici. */
export const services: Services = mockServices;

export { imageSource } from './images';
export * from './types';
