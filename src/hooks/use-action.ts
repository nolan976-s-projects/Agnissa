import { useMutation, useQueryClient } from '@tanstack/react-query';

import { toast } from '@/components/toast';
import { ServiceError } from '@/services';

interface Options<R> {
  onSuccess?: (result: R) => void;
  /** Reste « en cours » jusqu'au retour des données à jour. Utile pour un bouton à deux états. */
  untilFresh?: boolean;
}

/** Lance une action, affiche l'erreur en message court, et expose `isPending` pour le bouton. */
export function useAction<V, R>(
  action: (variables: V) => Promise<R>,
  { onSuccess, untilFresh }: Options<R> = {},
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: async (result) => {
      onSuccess?.(result);
      if (untilFresh) await client.invalidateQueries(undefined, { cancelRefetch: false });
    },
    onError: (error) =>
      toast(error instanceof ServiceError ? error.message : 'Action impossible. Réessayez.'),
  });
}
