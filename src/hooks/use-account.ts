import { useQuery } from '@tanstack/react-query';
import { router, type Href } from 'expo-router';

import { services } from '@/services';
import { useSession, type AccountReason } from '@/state/session';

/** Compte connecté. `undefined` pour un visiteur. */
export function useAccount() {
  const signedIn = useSession((s) => s.signedIn);
  const { data } = useQuery({
    queryKey: ['account'],
    queryFn: services.profile.account,
    enabled: signedIn,
  });
  return signedIn ? data : undefined;
}

/** Ouvre une page réservée aux comptes, ou passe d'abord par la connexion. */
export function openWithAccount(reason: AccountReason, href: Href) {
  const { signedIn, setPending } = useSession.getState();
  if (signedIn) {
    router.push(href);
  } else {
    setPending({ reason, href });
    router.push('/sign-in');
  }
}
