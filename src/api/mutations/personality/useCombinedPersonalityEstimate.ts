import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {fetchWithAuth} from '../../../lib/fetchWithAuth';

export type CombinedOceanAxis =
  | 'openness'
  | 'conscientiousness'
  | 'extraversion'
  | 'agreeableness'
  | 'neuroticism';

export interface AuxiliaryPersonalityObservation {
  source: 'bfi-29-fa' | 'self_authored_profile_and_messages';
  score: number;
  scale: {minimum: number; maximum: number};
  assessedAt?: string | null;
  instrumentId?: string;
  instrumentVersion?: string | null;
  itemSetStatus?: string;
  sourceVersion?: string | null;
  confidence?: number;
  confidenceCalibration?: 'uncalibrated';
  evidenceRecords?: Array<{
    sourceId?: string;
    sourceType?: string;
    quote?: string;
    sourceCreatedAt?: string | null;
  }>;
}

export interface CombinedPersonalityEstimate {
  source: 'auxiliary_source_comparison';
  version: string;
  status: 'auxiliary_source_comparison';
  assessedAt: string;
  sourceConsentEpochs: Record<string, string>;
  sourceAssessments: Record<string, Record<string, unknown>>;
  dimensions: Record<CombinedOceanAxis, {
    observations: AuxiliaryPersonalityObservation[];
  }>;
  calibrated: false;
  matchingEligible: false;
  compositeScores: null;
  combinationPolicy: string;
  limitations: string[];
}

interface CombinedEstimateResponse {
  enabled: boolean;
  assessment: CombinedPersonalityEstimate | null;
}

const QUERY_KEY = ['personality', 'combined-auxiliary-estimate'] as const;
const unwrap = <T,>(value: any): T => (value?.data ?? value) as T;

export async function getCombinedPersonalityEstimate() {
  return unwrap<CombinedEstimateResponse>(
    await fetchWithAuth('/personality/ocean/combined-estimate'),
  );
}

export async function buildCombinedPersonalityEstimate() {
  return unwrap<CombinedPersonalityEstimate>(
    await fetchWithAuth('/personality/ocean/combined-estimate', {method: 'POST'}),
  );
}

export function useCombinedPersonalityEstimate() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getCombinedPersonalityEstimate,
    staleTime: 30_000,
  });
}

export function useBuildCombinedPersonalityEstimate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: buildCombinedPersonalityEstimate,
    onSuccess: async () => {
      await queryClient.invalidateQueries({queryKey: QUERY_KEY});
    },
  });
}
