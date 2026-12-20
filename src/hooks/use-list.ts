import { useQuery } from '@tanstack/react-query';
import { useNetworkState } from 'expo-network';

import { useGallery, type ListName, type ListState } from '@/state/gallery';

export interface ListQuery<T> {
  state: Exclude<ListState, 'empty'>;
  items: T[];
  retry: () => void;
  refreshing: boolean;
}

/**
 * Lit une liste et en déduit son état. `name` permet à la galerie des états de forcer l'affichage.
 * Hors connexion, les données enregistrées sur le téléphone restent affichées.
 */
export function useList<T>(
  name: ListName,
  key: readonly unknown[],
  load: () => Promise<T[]>,
): ListQuery<T> {
  const query = useQuery({ queryKey: [name, ...key], queryFn: load });
  const forced = useGallery((s) => s.forced[name]);
  const force = useGallery((s) => s.force);
  const { isConnected } = useNetworkState();
  const offline = forced === 'offline' || isConnected === false;
  const state =
    forced === 'loading' || forced === 'error'
      ? forced
      : query.isPending
        ? 'loading'
        : query.isError
          ? 'error'
          : offline
            ? 'offline'
            : 'full';
  return {
    state,
    items: forced === 'empty' ? [] : (query.data ?? []),
    retry: () => {
      force(name, undefined);
      query.refetch();
    },
    refreshing: query.isRefetching,
  };
}
