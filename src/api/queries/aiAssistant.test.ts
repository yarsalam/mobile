import {fetchWithAuth} from '../../lib/fetchWithAuth';
import {fetchSuggestReply, retryAssistantMessage} from './aiAssistant';

jest.mock('../../lib/fetchWithAuth', () => ({
  fetchWithAuth: jest.fn(),
}));

const mockedFetch = fetchWithAuth as jest.MockedFunction<typeof fetchWithAuth>;

describe('fetchSuggestReply', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetch.mockResolvedValue({reply: 'پاسخ پیشنهادی'} as any);
  });

  it('uses the existing target-user chat contract without requiring an assistant conversation ID', async () => {
    await fetchSuggestReply(undefined, 'آخرین پیام طرف مقابل', 27);

    expect(mockedFetch).toHaveBeenCalledWith('/ai-assistant/suggest-reply', {
      method: 'POST',
      body: JSON.stringify({
        convId: undefined,
        targetUserId: 27,
        message: 'آخرین پیام طرف مقابل',
      }),
    });
  });

  it('preserves the legacy assistant-conversation request shape', async () => {
    await fetchSuggestReply(12, 'یک پیام برای دستیار');

    expect(mockedFetch).toHaveBeenCalledWith('/ai-assistant/suggest-reply', {
      method: 'POST',
      body: JSON.stringify({
        convId: 12,
        targetUserId: undefined,
        message: 'یک پیام برای دستیار',
      }),
    });
  });
});


describe('retryAssistantMessage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetch.mockResolvedValue({message: 'پاسخ مجدد'} as any);
  });

  it('retries the existing persisted user message without posting its content again', async () => {
    await retryAssistantMessage(12, 345);

    expect(mockedFetch).toHaveBeenCalledWith(
      '/ai-assistant/conversations/12/messages/345/retry',
      {method: 'POST'},
    );
  });
});

describe('AI product feature API contracts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetch.mockResolvedValue({status: 'ready'} as any);
  });

  it('requests profile explanation for the selected target user', async () => {
    const {fetchProfileExplanation} = await import('./aiAssistant');
    await fetchProfileExplanation(27);
    expect(mockedFetch).toHaveBeenCalledWith('/ai-assistant/profile-explanation', {
      method: 'POST',
      body: JSON.stringify({targetUserId: 27}),
    });
  });

  it('requests compatibility explanation for the selected target user', async () => {
    const {fetchCompatibilityExplanation} = await import('./aiAssistant');
    await fetchCompatibilityExplanation(28);
    expect(mockedFetch).toHaveBeenCalledWith('/ai-assistant/compatibility-explanation', {
      method: 'POST',
      body: JSON.stringify({targetUserId: 28}),
    });
  });

  it('requests a summary for the current conversation peer', async () => {
    const {fetchConversationSummary} = await import('./aiAssistant');
    await fetchConversationSummary(29);
    expect(mockedFetch).toHaveBeenCalledWith('/ai-assistant/conversation-summary', {
      method: 'POST',
      body: JSON.stringify({targetUserId: 29}),
    });
  });
});
