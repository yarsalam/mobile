import {fetchWithAuth} from '../../lib/fetchWithAuth';
import {updateImageVisibilityApi} from './image';

jest.mock('../../lib/fetchWithAuth', () => ({
  fetchWithAuth: jest.fn(),
}));

const mockedFetch = fetchWithAuth as jest.MockedFunction<
  typeof fetchWithAuth
>;

describe('updateImageVisibilityApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedFetch.mockResolvedValue({success: true} as any);
  });

  it.each([
    ['private', 'private'],
    ['public', 'public'],
    ['chat_contacts', 'chat_contacts'],
  ] as const)(
    'sends PATCH for %s visibility without selected user IDs',
    async (_label, visibility) => {
      await updateImageVisibilityApi({
        filename: 'profile image.webp',
        visibility,
      });

      expect(mockedFetch).toHaveBeenCalledWith(
        '/user-image/profile%20image.webp/visibility',
        {
          method: 'PATCH',
          body: JSON.stringify({visibility}),
        },
      );
    },
  );

  it('sends selected user IDs only for selected_users visibility', async () => {
    await updateImageVisibilityApi({
      filename: 'selected.webp',
      visibility: 'selected_users',
      selectedUserIds: [3, 8, 21],
    });

    expect(mockedFetch).toHaveBeenCalledWith(
      '/user-image/selected.webp/visibility',
      {
        method: 'PATCH',
        body: JSON.stringify({
          visibility: 'selected_users',
          selectedUserIds: [3, 8, 21],
        }),
      },
    );
  });

  it('defaults selected user IDs to an empty array', async () => {
    await updateImageVisibilityApi({
      filename: 'selected.webp',
      visibility: 'selected_users',
    });

    expect(mockedFetch).toHaveBeenCalledWith(
      '/user-image/selected.webp/visibility',
      {
        method: 'PATCH',
        body: JSON.stringify({
          visibility: 'selected_users',
          selectedUserIds: [],
        }),
      },
    );
  });

  it('rejects an empty filename', async () => {
    expect(() =>
      updateImageVisibilityApi({
        filename: '  ',
        visibility: 'private',
      }),
    ).toThrow('نام فایل تصویر مشخص نیست');

    expect(mockedFetch).not.toHaveBeenCalled();
  });

  it('rejects selected user IDs for non-selected visibility', async () => {
    expect(() =>
      updateImageVisibilityApi({
        filename: 'profile.webp',
        visibility: 'public',
        selectedUserIds: [3],
      }),
    ).toThrow(
      'انتخاب کاربران فقط برای سطح نمایش selected_users مجاز است',
    );

    expect(mockedFetch).not.toHaveBeenCalled();
  });
});
