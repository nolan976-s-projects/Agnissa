import { Redirect } from 'expo-router';

import { homeOf, useSession } from '@/state/session';

/** Premier lancement : la présentation. Ensuite : l'accueil du dernier mode utilisé. */
export default function Index() {
  const mode = useSession((s) => s.mode);
  return <Redirect href={mode ? homeOf(mode) : '/welcome'} />;
}
