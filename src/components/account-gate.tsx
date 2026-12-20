import { usePathname, type Href } from 'expo-router';
import type { ReactNode } from 'react';

import { openWithAccount } from '@/hooks/use-account';
import { useSession } from '@/state/session';

import { Message } from './states';

/** Les pages personnelles demandent un compte. Un visiteur voit comment se connecter. */
export function AccountGate({ children }: { children: ReactNode }) {
  const signedIn = useSession((s) => s.signedIn);
  const pathname = usePathname();
  if (signedIn) return children;
  return (
    <Message
      title="Connectez-vous"
      body="Cette page a besoin de votre compte."
      actions={[
        {
          title: "Se connecter ou s'inscrire",
          onPress: () => openWithAccount('page', pathname as Href),
        },
      ]}
    />
  );
}
