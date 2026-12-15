import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {fetchWithAuth} from '../../../lib/fetchWithAuth';

export type TextAnalysisSource = 'profile' | 'messages' | 'support_tickets' | 'assistant_prompts';

export interface TextAnalysisConsent {
  enabled: boolean;
  sources?: TextAnalysisSource[];
  policyVersion: string | null;
  requiredPolicyVersion?: string;
  grantedAt: string | null;
  revokedAt: string | null;
}

export interface OceanDimensionEstimate {
  score: number;
  confidence: number;
  evidence: string[];
  evidenceRecords?: Array<{
    sourceType: string;
    sourceId: string;
    sourceCreatedAt: string | null;
    sourceTimeKind?: 'created_at' | 'updated_at';
    extractedAt: string;
    quote: string;
    confidence: number;
  }>;
  confidenceCalibration: 'uncalibrated';
}

export interface TextOceanAssessment {
  status: string;
  source?: string;
  assessedAt?: string;
  sourceTypes?: string[];
  matchingEligible: false;
  calibrated: false;
  input?: {
    profileCharacters?: number;
    ownMessageCount?: number;
    assistantPromptCount?: number;
    totalAuthoredMessageCount?: number;
    totalCharacters?: number;
    sourceDocumentCount?: number;
    sourceCounts?: Record<string, number>;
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

export async function setTextAnalysisConsent(input: boolean | {enabled: boolean; sources?: TextAnalysisSource[]}) {
  const body = typeof input === 'boolean' ? {enabled: input} : input;
  return unwrap<TextAnalysisConsent>(
    await fetchWithAuth('/personality/text-analysis-consent', {
      method: 'PATCH',
      body: JSON.stringify(body),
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
      await queryClient.invalidateQueries({queryKey: ESTIMATE_KEY});
      await queryClient.invalidateQueries({queryKey: ['personality', 'combined-auxiliary-estimate']});
      await queryClient.invalidateQueries({queryKey: ['personality', 'combined-auxiliary-estimate']});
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
