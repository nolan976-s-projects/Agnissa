import { router } from 'expo-router';

import { toast } from '@/components/toast';

import { homeOf, useSession } from './session';

/**
 * Quitte la connexion ou l'inscription. `pages` : nombre de pages à refermer pour revenir là où la
 * personne était. On reprend ensuite l'action demandée, ou on ouvre l'accueil.
 */
export function leaveSignIn(pages: number) {
  const { pending, mode, setPending } = useSession.getState();
  setPending(null);
  if (pending) {
    router.dismiss(pages);
    router.push(pending.href);
    return;
  }
  if (router.canDismiss()) router.dismissAll();
  router.replace(homeOf(mode));
}

/** Connexion réussie. Une entreprise est toujours prestataire. */
export function enterAccount(pages: number, isCompany: boolean) {
  const { mode, setMode, setPending, signIn } = useSession.getState();
  signIn();
  if (isCompany && mode === 'jobber') {
    setMode('prestataire');
    setPending(null);
    toast('Une entreprise ne peut pas être jobber.');
  }
  leaveSignIn(pages);
}
