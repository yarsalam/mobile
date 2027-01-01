import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {useToast} from '../../../context/ToastContext';
import {
  useRequestVerification,
  useVerificationStatus,
} from './useVerification';

jest.mock('@tanstack/react-query', () => ({
  useMutation: jest.fn(),
  useQuery: jest.fn(),
  useQueryClient: jest.fn(),
}));

jest.mock('../../../context/ToastContext', () => ({
  useToast: jest.fn(),
}));

const mockedUseMutation = useMutation as jest.Mock;
const mockedUseQuery = useQuery as jest.Mock;
const mockedUseQueryClient = useQueryClient as jest.Mock;
const mockedUseToast = useToast as jest.Mock;

describe('face verification hooks', () => {
  const invalidateQueries = jest.fn();
  const showToast = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockedUseQueryClient.mockReturnValue({invalidateQueries});
    mockedUseToast.mockReturnValue({showToast});
    mockedUseMutation.mockReturnValue({mutate: jest.fn()});
    mockedUseQuery.mockReturnValue({data: undefined});
  });

  it('invalidates current user and verification status after a successful request', () => {
    useRequestVerification();

    const options = mockedUseMutation.mock.calls[0][0];

    options.onSuccess({
      success: true,
      verified: true,
      message: 'مقایسه چهره موفق بود',
    });

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['currentUser'],
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['verificationStatus'],
    });
    expect(showToast).toHaveBeenCalledWith(
      'مقایسه چهره موفق بود',
      'success',
    );
  });

  it('shows an error toast when similarity is insufficient', () => {
    useRequestVerification();

    const options = mockedUseMutation.mock.calls[0][0];

    options.onSuccess({
      success: true,
      verified: false,
      message: 'شباهت کافی نیست',
    });

    expect(showToast).toHaveBeenCalledWith(
      'شباهت کافی نیست',
      'error',
    );
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['verificationStatus'],
    });
  });

  it('shows an error toast when the server rejects the request', () => {
    useRequestVerification();

    const options = mockedUseMutation.mock.calls[0][0];

    options.onSuccess({
      success: false,
      message: 'درخواست انجام نشد',
    });

    expect(showToast).toHaveBeenCalledWith(
      'درخواست انجام نشد',
      'error',
    );
    expect(invalidateQueries).not.toHaveBeenCalled();
  });

  it('shows the request error message on mutation failure', () => {
    useRequestVerification();

    const options = mockedUseMutation.mock.calls[0][0];

    options.onError(new Error('network unavailable'));

    expect(showToast).toHaveBeenCalledWith(
      'network unavailable',
      'error',
    );
  });

  it('uses the verification status query key and five-minute stale time', () => {
    useVerificationStatus();

    expect(mockedUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ['verificationStatus'],
        staleTime: 5 * 60 * 1000,
        queryFn: expect.any(Function),
      }),
    );
  });
});
