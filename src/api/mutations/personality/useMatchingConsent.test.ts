import {fetchWithAuth} from '../../../lib/fetchWithAuth';
import {
  getPersonalityMatchingConsent,
  setPersonalityMatchingConsent,
} from './useMatchingConsent';

jest.mock('../../../lib/fetchWithAuth', () => ({fetchWithAuth: jest.fn()}));
const mockedFetch = fetchWithAuth as jest.MockedFunction<typeof fetchWithAuth>;

describe('independent personality Matching consent API', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reads both independent consent states', async () => {
    const value = {
      eligibleSources: ['validated_questionnaire', 'self_authored_profile_and_messages'],
      questionnaire: {eligible: true, enabled: true, grantedAt: 'q1', revokedAt: null},
      text: {eligible: true, enabled: false, grantedAt: null, revokedAt: null, calibrated: false},
      policyVersion: 'personality-matching-v1',
    };

    mockedFetch.mockResolvedValueOnce({data: value} as any);
    await expect(getPersonalityMatchingConsent()).resolves.toEqual(value);
  });

  it.each([
    ['validated_questionnaire', true],
    ['self_authored_profile_and_messages', false],
  ] as const)('sends an explicit independent update', async (source, enabled) => {
    mockedFetch.mockResolvedValueOnce({data: {ok: true}} as any);

    await setPersonalityMatchingConsent({source, enabled});

    expect(mockedFetch).toHaveBeenCalledWith(
      '/personality/matching-consent',
      {
        method: 'PATCH',
        body: JSON.stringify({source, enabled}),
      },
    );
  });
});
