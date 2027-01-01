import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../../queries/aiFeedback';
import { useAuth } from '../../../context/AuthContext';

export const useSubmitFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.submitFeedback,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback-metrics'] });
    },
  });
};

export const useFeedbackMetrics = () =>
  useQuery({
    queryKey: ['feedback-metrics'],
    queryFn: api.fetchFeedbackMetrics,
  });

export const useConversionInsights = (userId?: number) =>
  useQuery({
    queryKey: ['conversion-insights', userId],
    queryFn: () => api.fetchConversionInsights(userId),
  });

export const useTopFeatures = () =>
  useQuery({
    queryKey: ['top-features'],
    queryFn: api.fetchTopPerformingFeatures,
  });

export const useQuickFeedback = () => {
  const { user } = useAuth();
  const { mutateAsync } = useSubmitFeedback();

  const send = async (feature: string, value: any, extra?: any) => {
    if (!user) {
      throw new Error('برای ثبت بازخورد باید وارد حساب کاربری شوید.');
    }

    return mutateAsync({
      userId: user.id,
      feature,
      feedbackType: 'user_rating',
      value,
      source: 'in_app',
      ...extra,
    });
  };

  return { send };
};
