jest.mock('../config/api', () => ({
  API_BASE_URL: 'http://10.0.2.2:5001/',
}));

import {getFullImageUrl, getUserAvatarSource} from './imageUtils';

describe('imageUtils', () => {
  it('builds a protected API URL from a relative path', () => {
    expect(
      getFullImageUrl('/user-image/file/12/800/photo.webp'),
    ).toBe('http://10.0.2.2:5001/user-image/file/12/800/photo.webp');
  });

  it('preserves an absolute HTTP URL without adding cache parameters', () => {
    const url = 'https://cdn.example.test/photo.webp';

    expect(getFullImageUrl(url)).toBe(url);
  });

  it('returns null for an empty URL', () => {
    expect(getFullImageUrl()).toBeNull();
    expect(getFullImageUrl('')).toBeNull();
  });

  it('keeps the avatar source contract for image URLs', () => {
    expect(
      getUserAvatarSource({
        avatarUrl: '/user-image/file/12/800/photo.webp',
        gender: 'men',
      }),
    ).toEqual({
      uri: 'http://10.0.2.2:5001/user-image/file/12/800/photo.webp',
    });
  });
});
