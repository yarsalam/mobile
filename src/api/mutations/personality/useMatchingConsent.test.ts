import {fetchWithAuth} from '../../../lib/fetchWithAuth';
import {
  getPersonalityMatchingConsent,
  setPersonalityMatchingConsent,
} from './useMatchingConsent';

jest.mock('../../../lib/fetchWithAuth', () => ({fetchWithAuth: jest.fn()}));
const mockedFetch = fetchWithAuth as jest.MockedFunction<typeof fetchWithAuth>;

describe('personality Matching consent API contract', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reads the independent Matching consent state', async () => {
    const value = {
      enabled: false,
      matchingEligible: false,
      policyVersion: 'personality-matching-v1',
      grantedAt: null,
      revokedAt: null,
      updatedAt: null,
    };
    mockedFetch.mockResolvedValueOnce({data: value} as any);
    await expect(getPersonalityMatchingConsent()).resolves.toEqual(value);
    expect(mockedFetch).toHaveBeenCalledWith('/personality/matching-consent');
  });

  it('sends an explicit grant or revocation', async () => {
    const value = {enabled: true, policyVersion: 'personality-matching-v1'};
    mockedFetch.mockResolvedValueOnce({data: value} as any);
    await expect(setPersonalityMatchingConsent(true)).resolves.toEqual(value);
    expect(mockedFetch).toHaveBeenCalledWith('/personality/matching-consent', {
      method: 'PATCH',
      body: JSON.stringify({enabled: true}),
    });
  });
});
