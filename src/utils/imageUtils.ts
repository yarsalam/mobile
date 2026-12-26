import {API_BASE_URL} from '../config/api';

const maleAvatar = require('../assets/img/man_avt.png');
const femaleAvatar = require('../assets/img/woman_avt.png');

export const getFullImageUrl = (relativeUrl?: string) => {
  if (!relativeUrl) return null;
  if (/^https?:\/\//i.test(relativeUrl)) return relativeUrl;
  return `${API_BASE_URL.replace(/\/+$/, '')}/${relativeUrl.replace(/^\/+/, '')}`;
};
export const getUserAvatarSource = (userOrOptions: { avatarUrl?: string | null; gender?: string }) => {
  const { avatarUrl, gender } = userOrOptions;
  if (avatarUrl) return { uri: getFullImageUrl(avatarUrl) };

  const normalizedGender = gender?.trim().toLowerCase();
  const isFemale = ['women', 'woman', 'female'].includes(normalizedGender || '');

  return isFemale ? femaleAvatar : maleAvatar;
};

export const isDefaultAvatarSource = (source: unknown): boolean =>
  source === maleAvatar || source === femaleAvatar;
