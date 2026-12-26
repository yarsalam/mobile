import {fetchWithAuth} from '../../lib/fetchWithAuth';
import {editMessage, sendMessage} from './messages';

jest.mock('../../lib/fetchWithAuth', () => ({
  fetchWithAuth: jest.fn(),
}));

const mockedFetch = fetchWithAuth as jest.MockedFunction<typeof fetchWithAuth>;

describe('sendMessage moderation acknowledgement', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetch.mockResolvedValue({id: 1} as any);
  });

  it('sends explicit acknowledgement only when the user accepted a medium warning', async () => {
    await sendMessage({
      to_id: 8,
      content: 'متن پیام',
      acceptModerationWarning: true,
      operationId: 'send-operation-1',
    });

    expect(mockedFetch).toHaveBeenCalledWith('/messages', {
      method: 'POST',
      body: JSON.stringify({
        to_id: 8,
        content: 'متن پیام',
        acceptModerationWarning: true,
        operationId: 'send-operation-1',
      }),
    });
  });

  it('does not send an acknowledgement by default', async () => {
    await sendMessage({to_id: 8, content: 'متن پیام'});

    expect(mockedFetch).toHaveBeenCalledWith('/messages', {
      method: 'POST',
      body: JSON.stringify({to_id: 8, content: 'متن پیام'}),
    });
  });

  it('passes explicit moderation acknowledgement when editing a message', async () => {
    await editMessage({
      messageId: 19,
      content: 'متن ویرایش‌شده',
      acceptModerationWarning: true,
      operationId: 'edit-operation-1',
    });

    expect(mockedFetch).toHaveBeenCalledWith('/messages/19', {
      method: 'PATCH',
      body: JSON.stringify({
        content: 'متن ویرایش‌شده',
        acceptModerationWarning: true,
        operationId: 'edit-operation-1',
      }),
    });
  });
});
