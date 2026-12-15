import {fetchWithAuth} from '../../../lib/fetchWithAuth';
import {
  getCombinedPersonalityEstimate,
  buildCombinedPersonalityEstimate,
} from './useCombinedPersonalityEstimate';

jest.mock('../../../lib/fetchWithAuth', () => ({fetchWithAuth: jest.fn()}));
const mockedFetch = fetchWithAuth as jest.MockedFunction<typeof fetchWithAuth>;

describe('auxiliary combined personality API contract', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reads only the current consent-epoch comparison report', async () => {
    const value = {
      enabled: true,
      assessment: {
        source: 'auxiliary_source_comparison',
        status: 'auxiliary_source_comparison',
        matchingEligible: false,
        calibrated: false,
        compositeScores: null,
      },
    };
    mockedFetch.mockResolvedValueOnce({data: value} as any);

    await expect(getCombinedPersonalityEstimate()).resolves.toEqual(value);
    expect(mockedFetch).toHaveBeenCalledWith(
      '/personality/ocean/combined-estimate',
    );
  });

  it('builds the report through the authenticated endpoint without sending client scores', async () => {
    const value = {
      source: 'auxiliary_source_comparison',
      matchingEligible: false,
      calibrated: false,
      compositeScores: null,
    };
    mockedFetch.mockResolvedValueOnce({data: value} as any);

    await expect(buildCombinedPersonalityEstimate()).resolves.toEqual(value);
    expect(mockedFetch).toHaveBeenCalledWith(
      '/personality/ocean/combined-estimate',
      {method: 'POST'},
    );
  });
});
