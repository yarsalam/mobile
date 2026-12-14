import React, {useEffect, useState} from 'react';
import {
  Image,
  ImageProps,
  ImageSourcePropType,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {API_BASE_URL} from '../../config/api';

type Props = Omit<ImageProps, 'source'> & {
  source: ImageSourcePropType;
};

const normalizeUri = (uri?: string): string | undefined => {
  if (!uri) return undefined;

  const base = API_BASE_URL.replace(/\/+$/, '');

  if (/^https?:\/\//i.test(uri)) {
    return uri;
  }

  return `${base}/${uri.replace(/^\/+/, '')}`;
};

const isProtectedApiImage = (uri?: string): boolean => {
  if (!uri) return false;

  const base = API_BASE_URL.replace(/\/+$/, '');
  return uri.startsWith(`${base}/user-image/file/`);
};

const AuthorizedImage: React.FC<Props> = ({source, ...imageProps}) => {
  const [authorization, setAuthorization] = useState<string | null>(null);
  const [tokenLoaded, setTokenLoaded] = useState(false);

  const sourceObject =
    !Array.isArray(source) && typeof source === 'object' && source !== null
      ? (source as {
          uri?: string;
          headers?: Record<string, string>;
        })
      : undefined;

  const normalizedUri = normalizeUri(sourceObject?.uri);
  const requiresAuth = isProtectedApiImage(normalizedUri);

  useEffect(() => {
    let active = true;

    if (!requiresAuth) {
      setAuthorization(null);
      setTokenLoaded(true);

      return () => {
        active = false;
      };
    }

    setTokenLoaded(false);

    const loadToken = async () => {
      try {
        const token =
          (await AsyncStorage.getItem('auth_token')) ||
          (await AsyncStorage.getItem('temp_auth_token'));

        if (active) {
          setAuthorization(token ? `Bearer ${token}` : null);
          setTokenLoaded(true);
        }
      } catch {
        if (active) {
          setAuthorization(null);
          setTokenLoaded(true);
        }
      }
    };

    loadToken();

    return () => {
      active = false;
    };
  }, [requiresAuth, normalizedUri]);

  if (requiresAuth && !tokenLoaded) {
    return null;
  }

  if (requiresAuth && !authorization) {
    return null;
  }

  const resolvedSource =
    sourceObject && normalizedUri
      ? {
          ...sourceObject,
          uri: normalizedUri,
          ...(requiresAuth
            ? {
                headers: {
                  ...sourceObject.headers,
                  Authorization: authorization as string,
                },
              }
            : {}),
        }
      : source;

  return (
    <Image
      {...imageProps}
      source={resolvedSource as ImageSourcePropType}
      onLoad={imageProps.onLoad}
      onError={imageProps.onError}
    />
  );
};
export default AuthorizedImage;
