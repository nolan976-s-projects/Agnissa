import { useQuery } from '@tanstack/react-query';

import type { Mode } from '@/domain/types';
import { services } from '@/services';
import { useSession } from '@/state/session';

/** Nombre de conversations avec un message non lu, dans un mode. */
export function useUnread(mode: Mode): number {
  const signedIn = useSession((s) => s.signedIn);
  const { data } = useQuery({
    queryKey: ['messages', mode],
    queryFn: () => services.messages.conversations(mode),
    enabled: signedIn,
  });
  return signedIn ? (data?.filter((c) => c.unread).length ?? 0) : 0;
}
