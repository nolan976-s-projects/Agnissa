import { useQuery } from '@tanstack/react-query';

import { isSiret } from '@/domain/validation';
import { services } from '@/services';

/** Cherche l'entreprise dès que le SIRET a 14 chiffres. */
export function useCompany(siret: string) {
  const digits = siret.replace(/\D/g, '');
  const { data, isFetching, isError } = useQuery({
    queryKey: ['company', digits],
    queryFn: () => services.auth.lookupCompany(digits),
    enabled: isSiret(digits),
  });
  return { found: data, searching: isFetching && !data, failed: isError };
}
