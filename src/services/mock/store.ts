import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStore } from 'zustand/vanilla';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createSeed, type DemoDb } from '@/mocks/seed';

/** Délai simulé des requêtes, en millisecondes. Les tests le mettent à zéro. */
export const network = { min: 300, max: 800 };

export const wait = () =>
  new Promise<void>((resolve) =>
    setTimeout(resolve, network.min + Math.random() * (network.max - network.min)),
  );

/** Base de démo, enregistrée sur le téléphone. */
export const demoStore = createStore<{ db: DemoDb }>()(
  persist(() => ({ db: createSeed() }), {
    name: 'agnissa-demo',
    version: 1,
    storage: createJSONStorage(() => AsyncStorage),
    // Après un changement de format, on repart d'une démo neuve.
    migrate: () => ({ db: createSeed() }),
  }) as never,
);

export const db = () => demoStore.getState().db;

/** Modifie une copie de la base, puis l'enregistre. */
export function update<T>(change: (draft: DemoDb) => T): T {
  const draft = JSON.parse(JSON.stringify(db())) as DemoDb;
  const result = change(draft);
  demoStore.setState({ db: draft });
  return result;
}

let counter = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${counter++}`;
export const nowIso = () => new Date().toISOString();
