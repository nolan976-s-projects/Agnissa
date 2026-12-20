import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Href } from 'expo-router';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Mode } from '@/domain/types';

/** Ce que la personne voulait faire quand on lui a demandé un compte. */
export type AccountReason = 'apply' | 'message' | 'publish' | 'offer' | 'page';

interface Session {
  /** `null` tant que la personne n'a pas choisi, au premier lancement. */
  mode: Mode | null;
  signedIn: boolean;
  pending: { reason: AccountReason; href: Href } | null;
  setMode: (mode: Mode) => void;
  setPending: (pending: Session['pending']) => void;
  signIn: () => void;
  signOut: () => void;
}

export const useSession = create<Session>()(
  persist(
    (set) => ({
      mode: null,
      signedIn: false,
      pending: null,
      setMode: (mode) => set({ mode }),
      setPending: (pending) => set({ pending }),
      signIn: () => set({ signedIn: true }),
      signOut: () => set({ signedIn: false, mode: null, pending: null }),
    }),
    {
      name: 'agnissa-session',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ mode, signedIn }) => ({ mode, signedIn }),
    },
  ),
);

export const homeOf = (mode: Mode | null): Href =>
  mode === 'prestataire' ? '/prestataire' : '/jobber';
