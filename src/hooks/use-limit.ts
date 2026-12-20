import { useQuery } from '@tanstack/react-query';

import { services } from '@/services';
import { useSession } from '@/state/session';

/** Portefeuille du jobber connecté, avec son activité et son plafond. */
export function useWallet() {
  const signedIn = useSession((s) => s.signedIn);
  const { data } = useQuery({
    queryKey: ['wallet', 'summary'],
    queryFn: services.wallet.get,
    enabled: signedIn,
  });
  return signedIn ? data : undefined;
}
