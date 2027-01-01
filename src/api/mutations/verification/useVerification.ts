import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {
  getVerificationStatus,
  requestVerification,
  VerificationRequestPayload,
} from '../../queries/verification';
import {useToast} from '../../../context/ToastContext';

// درخواست مقایسه شباهت چهره
export const useRequestVerification = () => {
  const queryClient = useQueryClient();
  const {showToast} = useToast();

  return useMutation({
    mutationFn: (payload: VerificationRequestPayload) =>
      requestVerification(payload),
    onSuccess: data => {
      if (data?.success) {
        void queryClient.invalidateQueries({queryKey: ['currentUser']});
        void queryClient.invalidateQueries({
          queryKey: ['verificationStatus'],
        });

        if (data.verified === true) {
          showToast(
            data.message || 'مقایسه چهره موفق بود',
            'success',
          );
        } else {
          showToast(
            data.message || 'شباهت چهره برای تأیید کافی نبود',
            'error',
          );
        }
      } else {
        showToast(data?.message || 'مقایسه چهره انجام نشد', 'error');
      }
    },
    onError: (error: Error) => {
      showToast(error?.message || 'خطا در برقراری ارتباط', 'error');
    },
  });
};

// وضعیت تأیید چهره
export const useVerificationStatus = () =>
  useQuery({
    queryKey: ['verificationStatus'],
    queryFn: getVerificationStatus,
    staleTime: 1000 * 60 * 5,
  });
