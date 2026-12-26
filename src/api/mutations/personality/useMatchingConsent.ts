import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {fetchWithAuth} from '../../../lib/fetchWithAuth';

export type PersonalityMatchingSource =
  | 'validated_questionnaire'
  | 'self_authored_profile_and_messages';

export interface PersonalityMatchingConsentSourceState {
  eligible: boolean;
  enabled: boolean;
  policyVersion: string | null;
  grantedAt: string | null;
  revokedAt: string | null;
}

export interface PersonalityMatchingConsent {
  visible: boolean;
  questionnaire: PersonalityMatchingConsentSourceState;
  text: PersonalityMatchingConsentSourceState & {
    calibrated: false;
  };
  indexRefresh?: 'completed' | 'pending';
}

export interface UpdatePersonalityMatchingConsentInput {
  source: PersonalityMatchingSource;
  enabled: boolean;
}

const QUERY_KEY = ['personality', 'matching-consent'] as const;
const unwrap = <T,>(value: any): T => (value?.data ?? value) as T;

export async function getPersonalityMatchingConsent() {
  return unwrap<PersonalityMatchingConsent>(
    await fetchWithAuth('/personality/matching-consent'),
  );
}

export async function setPersonalityMatchingConsent(
  input: UpdatePersonalityMatchingConsentInput,
) {
  return unwrap<PersonalityMatchingConsent>(
    await fetchWithAuth('/personality/matching-consent', {
      method: 'PATCH',
      body: JSON.stringify(input),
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
    onSuccess: async consent => {
      queryClient.setQueryData(QUERY_KEY, consent);
      await queryClient.invalidateQueries({queryKey: QUERY_KEY});
      await queryClient.invalidateQueries({queryKey: ['suggestions']});
    },
  });
}
