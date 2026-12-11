import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {fetchWithAuth} from '../../../lib/fetchWithAuth';

export interface TextAnalysisConsent {
  enabled: boolean;
  policyVersion: string | null;
  grantedAt: string | null;
  revokedAt: string | null;
}

export interface PersonalityMatchingConsent {
  enabled: boolean;
  source: string | null;
  eligibleSources: string[];
  policyVersion: string | null;
  grantedAt: string | null;
  revokedAt: string | null;
  indexRefresh?: 'completed' | 'pending';
}

export interface OceanDimensionEstimate {
  score: number;
  confidence: number;
  evidence: string[];
  confidenceCalibration: 'uncalibrated';
}

export interface TextOceanAssessment {
  status: string;
  source?: string;
  assessedAt?: string;
  matchingEligible: false;
  calibrated: false;
  input?: {
    profileCharacters?: number;
    ownMessageCount?: number;
    totalCharacters?: number;
  };
  scores?: Partial<Record<
    'openness' | 'conscientiousness' | 'extraversion' | 'agreeableness' | 'neuroticism',
    OceanDimensionEstimate | null
  >>;
  limitations?: string[];
}

type EstimateResponse = {
  enabled: boolean;
  assessment: TextOceanAssessment | null;
};

const CONSENT_KEY = ['personality', 'text-analysis-consent'] as const;
const ESTIMATE_KEY = ['personality', 'text-ocean-estimate'] as const;
const MATCHING_CONSENT_KEY = ['personality', 'matching-consent'] as const;

const unwrap = <T,>(value: any): T => (value?.data ?? value) as T;

export async function getTextAnalysisConsent() {
  return unwrap<TextAnalysisConsent>(
    await fetchWithAuth('/personality/text-analysis-consent'),
  );
}

export async function getTextOceanEstimate() {
  return unwrap<EstimateResponse>(
    await fetchWithAuth('/personality/ocean/text-estimate'),
  );
}

export async function setTextAnalysisConsent(enabled: boolean) {
  return unwrap<TextAnalysisConsent>(
    await fetchWithAuth('/personality/text-analysis-consent', {
      method: 'PATCH',
      body: JSON.stringify({enabled}),
    }),
  );
}

export async function getPersonalityMatchingConsent() {
  return unwrap<PersonalityMatchingConsent>(
    await fetchWithAuth('/personality/matching-consent'),
  );
}

export async function setPersonalityMatchingConsent(input: {
  enabled: boolean;
  source?: string;
}) {
  return unwrap<PersonalityMatchingConsent>(
    await fetchWithAuth('/personality/matching-consent', {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  );
}

export async function runTextOceanEstimate() {
  return unwrap<TextOceanAssessment>(
    await fetchWithAuth('/personality/ocean/text-estimate', {
      method: 'POST',
    }),
  );
}

export function useTextAnalysisConsent() {
  return useQuery({
    queryKey: CONSENT_KEY,
    queryFn: getTextAnalysisConsent,
    staleTime: 30_000,
  });
}

export function usePersonalityMatchingConsent() {
  return useQuery({
    queryKey: MATCHING_CONSENT_KEY,
    queryFn: getPersonalityMatchingConsent,
    staleTime: 15_000,
  });
}

export function useSetPersonalityMatchingConsent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setPersonalityMatchingConsent,
    onSuccess: async (consent) => {
      queryClient.setQueryData(MATCHING_CONSENT_KEY, consent);
      await queryClient.invalidateQueries({queryKey: MATCHING_CONSENT_KEY});
    },
  });
}

export function useTextOceanEstimate(enabled: boolean) {
  return useQuery({
    queryKey: ESTIMATE_KEY,
    enabled,
    queryFn: getTextOceanEstimate,
    staleTime: 30_000,
  });
}

export function useSetTextAnalysisConsent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setTextAnalysisConsent,
    onSuccess: async (consent) => {
      queryClient.setQueryData(CONSENT_KEY, consent);
      if (!consent.enabled) {
        queryClient.setQueryData(ESTIMATE_KEY, {
          enabled: false,
          assessment: null,
        });
      }
      await Promise.all([
        queryClient.invalidateQueries({queryKey: ESTIMATE_KEY}),
        queryClient.invalidateQueries({queryKey: MATCHING_CONSENT_KEY}),
      ]);
    },
  });
}

export function useRunTextOceanEstimate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: runTextOceanEstimate,
    onSuccess: async (assessment) => {
      queryClient.setQueryData(ESTIMATE_KEY, {
        enabled: true,
        assessment,
      });
      await queryClient.invalidateQueries({queryKey: ESTIMATE_KEY});
    },
  });
}
