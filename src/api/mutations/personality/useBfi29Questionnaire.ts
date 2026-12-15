import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {fetchWithAuth} from '../../../lib/fetchWithAuth';

export type Bfi29Factor =
  | 'openness'
  | 'conscientiousness'
  | 'extraversion'
  | 'agreeableness'
  | 'neuroticism';

export interface Bfi29QuestionnaireItem {
  id: number;
  text: string;
  factor: Bfi29Factor;
  reverse: boolean;
}

export interface Bfi29QuestionnaireData {
  enabled: boolean;
  consent: {
    policyVersion: string | null;
    grantedAt: string | null;
    revokedAt: string | null;
  };
  instrument: {
    instrumentId: string;
    version: string;
    itemSetStatus: string;
    itemSetNote: string;
    responseScale: {
      minimum: number;
      maximum: number;
      labels: Record<number, string>;
    };
    source: {
      authors: string;
      year: number;
      reportedSample: number;
      reportedCronbachAlphaRange: number[];
      limitation: string;
    };
    factorLabels: Record<Bfi29Factor, string>;
    items: Bfi29QuestionnaireItem[];
  };
  assessment: {
    instrumentId: string;
    instrumentVersion: string;
    itemSetStatus: string;
    status: string;
    assessedAt: string;
    answers: Record<string, number>;
    scores: Record<Bfi29Factor, number>;
    matchingEligible: false;
    calibrated: false;
    limitations: string[];
  } | null;
}

const QUERY_KEY = ['personality', 'bfi29-fa'] as const;
const unwrap = <T,>(value: any): T => (value?.data ?? value) as T;

export async function getBfi29Questionnaire() {
  return unwrap<Bfi29QuestionnaireData>(
    await fetchWithAuth('/personality/questionnaire/bfi29-fa'),
  );
}

export async function setBfi29QuestionnaireConsent(enabled: boolean) {
  return unwrap(
    await fetchWithAuth('/personality/questionnaire-consent', {
      method: 'PATCH',
      body: JSON.stringify({enabled}),
    }),
  );
}

export async function submitBfi29Questionnaire(answers: Record<number, number>) {
  return unwrap<Bfi29QuestionnaireData['assessment']>(
    await fetchWithAuth('/personality/questionnaire/bfi29-fa', {
      method: 'POST',
      body: JSON.stringify({answers}),
    }),
  );
}

export function useBfi29Questionnaire() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getBfi29Questionnaire,
    staleTime: 30_000,
  });
}

export function useSetBfi29QuestionnaireConsent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setBfi29QuestionnaireConsent,
    onSuccess: async () => {
      await queryClient.invalidateQueries({queryKey: QUERY_KEY});
      await queryClient.invalidateQueries({queryKey: ['personality', 'combined-auxiliary-estimate']});
      await queryClient.invalidateQueries({queryKey: ['personality', 'combined-auxiliary-estimate']});
    },
  });
}

export function useSubmitBfi29Questionnaire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitBfi29Questionnaire,
    onSuccess: async () => {
      await queryClient.invalidateQueries({queryKey: QUERY_KEY});
    },
  });
}
