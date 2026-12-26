import {fetchWithAuth} from '../../../lib/fetchWithAuth';
import {
  getBfi29Questionnaire,
  setBfi29QuestionnaireConsent,
  submitBfi29Questionnaire,
} from './useBfi29Questionnaire';

jest.mock('../../../lib/fetchWithAuth', () => ({
  fetchWithAuth: jest.fn(),
}));

const mockedFetch = fetchWithAuth as jest.MockedFunction<typeof fetchWithAuth>;

describe('BFI-29 questionnaire API contract', () => {
  beforeEach(() => jest.clearAllMocks());

  it('loads the questionnaire and current consent state', async () => {
    const value = {
      enabled: false,
      consent: {
        policyVersion: 'bfi29-fa-consent-v1',
        grantedAt: null,
        revokedAt: null,
      },
      instrument: {instrumentId: 'bfi-29-fa', items: []},
      assessment: null,
    };

    mockedFetch.mockResolvedValueOnce({data: value} as any);

    await expect(getBfi29Questionnaire()).resolves.toEqual(value);
    expect(mockedFetch).toHaveBeenCalledWith(
      '/personality/questionnaire/bfi29-fa',
    );
  });

  it('sends questionnaire consent independently', async () => {
    const value = {enabled: true};

    mockedFetch.mockResolvedValueOnce({data: value} as any);

    await expect(setBfi29QuestionnaireConsent(true)).resolves.toEqual(value);
    expect(mockedFetch).toHaveBeenCalledWith(
      '/personality/questionnaire-consent',
      {
        method: 'PATCH',
        body: JSON.stringify({enabled: true}),
      },
    );
  });

  it('submits answers without sending client-generated scores', async () => {
    const answers = {1: 4, 2: 2, 29: 5};
    const value = {
      instrumentId: 'bfi-29-fa',
      matchingEligible: false,
      calibrated: false,
    };

    mockedFetch.mockResolvedValueOnce({data: value} as any);

    await expect(submitBfi29Questionnaire(answers)).resolves.toEqual(value);
    expect(mockedFetch).toHaveBeenCalledWith(
      '/personality/questionnaire/bfi29-fa',
      {
        method: 'POST',
        body: JSON.stringify({answers}),
      },
    );
  });
});
