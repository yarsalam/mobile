import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {fetchWithAuth} from '../../../lib/fetchWithAuth';

export interface PersonalityMatchingConsent {
  enabled: boolean;
  source: string | null;
  eligibleSources: string[];
  policyVersion: string | null;
  grantedAt: string | null;
  revokedAt: string | null;
  updatedAt: string | null;
}

const QUERY_KEY = ['personality', 'matching-consent'] as const;
const unwrap = <T,>(value: any): T => (value?.data ?? value) as T;

export async function getPersonalityMatchingConsent() {
  return unwrap<PersonalityMatchingConsent>(
    await fetchWithAuth('/personality/matching-consent'),
  );
}

export async function setPersonalityMatchingConsent(input: boolean | {enabled: boolean; source?: string}) {
  const body = typeof input === 'boolean' ? {enabled: input} : input;
  return unwrap<PersonalityMatchingConsent>(
    await fetchWithAuth('/personality/matching-consent', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  );
}

export function usePersonalityMatchingConsent() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getPersonalityMatchingConsent,
    staleTime: 30_000,
  });
}

export function useSetPersonalityMatchingConsent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setPersonalityMatchingConsent,
    onSuccess: async (consent) => {
      queryClient.setQueryData(QUERY_KEY, consent);
      await queryClient.invalidateQueries({queryKey: QUERY_KEY});
      await queryClient.invalidateQueries({queryKey: ['suggestions']});
    },
  });
}
