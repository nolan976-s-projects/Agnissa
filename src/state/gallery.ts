import { create } from 'zustand';

export const LIST_NAMES = {
  listings: 'Annonces (accueil jobber)',
  dashboard: 'Accueil prestataire',
  jobbers: 'Trouver quelqu’un',
  myListings: 'Mes annonces',
  candidates: 'Candidats',
  bookings: 'Prestations',
  messages: 'Messages',
  offers: 'Mes services',
  wallet: 'Portefeuille',
  notifications: 'Notifications',
} as const;

export type ListName = keyof typeof LIST_NAMES;
export type ListState = 'full' | 'empty' | 'loading' | 'error' | 'offline';

interface Gallery {
  forced: Partial<Record<ListName, ListState>>;
  force: (list: ListName, state: ListState | undefined) => void;
  clear: () => void;
}

/** États forcés depuis l'écran caché « Galerie des états ». Rien n'est enregistré. */
export const useGallery = create<Gallery>()((set) => ({
  forced: {},
  force: (list, state) => set((s) => ({ forced: { ...s.forced, [list]: state } })),
  clear: () => set({ forced: {} }),
}));
