import AsyncStorage from '@react-native-async-storage/async-storage';
import {getDeviceHeaders} from './deviceInfo';
import {API_BASE_URL} from '../config/api';

const resolveApiUrl = (url: string) =>
  /^https?:\/\//i.test(url)
    ? url
    : `${API_BASE_URL}/${url.replace(/^\/+/, '')}`;

export const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const requestUrl = resolveApiUrl(url);
  const method = (options.method || 'GET').toUpperCase();
  const isFormData = options.body instanceof FormData;

  const authToken =
    (await AsyncStorage.getItem('auth_token')) ||
    (await AsyncStorage.getItem('temp_auth_token'));
  const deviceHeaders = await getDeviceHeaders();
  const headers: Record<string, string> = {
    ...(!isFormData ? {'Content-Type': 'application/json'} : {}),
    ...(options.headers as Record<string, string> | undefined),
    ...deviceHeaders,
    ...(authToken ? {Authorization: `Bearer ${authToken}`} : {}),
  };

  // React Native fetch requires absolute URLs; accept relative API paths consistently.
  // Let fetch set the multipart boundary for FormData requests.
  if (isFormData) delete headers['Content-Type'];

  const response = await fetch(requestUrl, {...options, method, headers});

  if (response.status === 401) {
    if (requestUrl.includes('/auth/me')) {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('temp_auth_token');
    }
    throw new Error('UNAUTHORIZED');
  }

  const raw = await response.text();
  let parsed: any = null;

  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    if (!response.ok) throw new Error('خطا در سرور');
    return raw;
  }

  if (!response.ok) {
    const error = new Error(parsed?.message || 'خطا در سرور') as Error & {
      code?: string | null;
      status?: number;
      conversationId?: number;
      userMessageId?: number;
      messagePersisted?: boolean;
    };
    error.code = parsed?.code || null;
    error.status = response.status;
    error.conversationId = parsed?.conversationId;
    error.userMessageId = parsed?.userMessageId;
    error.messagePersisted = parsed?.messagePersisted === true;
    throw error;
  }

  return parsed;
};
