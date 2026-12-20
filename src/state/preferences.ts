import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Appearance = 'light' | 'dark' | 'system';

interface Preferences {
  appearance: Appearance;
  notifications: { bookings: boolean; messages: boolean; listings: boolean };
  setAppearance: (appearance: Appearance) => void;
  toggleNotification: (key: keyof Preferences['notifications']) => void;
}

/** Réglages du téléphone : ils restent après une déconnexion. */
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      appearance: 'system',
      notifications: { bookings: true, messages: true, listings: false },
      setAppearance: (appearance) => set({ appearance }),
      toggleNotification: (key) =>
        set((s) => ({ notifications: { ...s.notifications, [key]: !s.notifications[key] } })),
    }),
    { name: 'agnissa-preferences', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
