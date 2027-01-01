import {fetchWithAuth} from '../../lib/fetchWithAuth';
import {
  getVerificationStatus,
  requestVerification,
} from './verification';

jest.mock('../../lib/fetchWithAuth', () => ({
  fetchWithAuth: jest.fn(),
}));

const mockedFetch = fetchWithAuth as jest.MockedFunction<
  typeof fetchWithAuth
>;

describe('face verification API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetches the current verification status', async () => {
    const status = {
      verified: false,
      verifiedAt: null,
      trustScore: 50,
      badge: null,
      consentRecorded: false,
      purpose: 'face_similarity_only',
      identityVerified: false,
      livenessVerified: false,
    };

    mockedFetch.mockResolvedValueOnce(status as any);

    await expect(getVerificationStatus()).resolves.toEqual(status);

    expect(mockedFetch).toHaveBeenCalledWith('/verification/status');
  });

  it('sends selfie and explicit consent as multipart form data', async () => {
    const response = {
      success: true,
      verified: true,
      confidence: 0.91,
      message: 'مقایسه چهره موفق بود',
    };

    mockedFetch.mockResolvedValueOnce(response as any);
    const appendSpy = jest.spyOn(FormData.prototype, 'append');

    await expect(
      requestVerification({
        selfieFile: {
          uri: 'file:///selfie.jpg',
          type: 'image/jpeg',
          name: 'selfie.jpg',
        },
        consent: true,
      }),
    ).resolves.toEqual(response);

    expect(mockedFetch).toHaveBeenCalledTimes(1);

    const [url, options] = mockedFetch.mock.calls[0];

    expect(url).toBe('/verification/request');
    expect(options?.method).toBe('POST');
    expect(options?.body).toBeInstanceOf(FormData);

    expect(appendSpy).toHaveBeenCalledWith(
      'selfie',
      expect.objectContaining({
        uri: 'file:///selfie.jpg',
        type: 'image/jpeg',
        name: 'selfie.jpg',
      }),
    );
    expect(appendSpy).toHaveBeenCalledWith('consent', 'true');
  });

  it('rejects a request without explicit consent', async () => {
    await expect(
      requestVerification({
        selfieFile: {
          uri: 'file:///selfie.jpg',
          type: 'image/jpeg',
          name: 'selfie.jpg',
        },
        consent: false as true,
      }),
    ).rejects.toThrow('رضایت صریح برای مقایسه تصویر الزامی است');

    expect(mockedFetch).not.toHaveBeenCalled();
  });

  it('rejects a request without a selfie URI', async () => {
    await expect(
      requestVerification({
        selfieFile: {
          uri: '',
          type: 'image/jpeg',
          name: 'selfie.jpg',
        },
        consent: true,
      }),
    ).rejects.toThrow('تصویر سلفی انتخاب نشده است');

    expect(mockedFetch).not.toHaveBeenCalled();
  });
});
