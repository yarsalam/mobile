import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Image,
  ImageProps,
  ImageSourcePropType,
  StyleSheet,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {API_BASE_URL} from '../../config/api';
import {isDefaultAvatarSource} from '../../utils/imageUtils';

type Props = Omit<ImageProps, 'source'> & {
  source: ImageSourcePropType;
};

const normalizeUri = (uri?: string): string | undefined => {
  if (!uri) return undefined;
  const base = API_BASE_URL.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(uri)) return uri;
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
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const shimmer = useRef(new Animated.Value(0)).current;

  const sourceObject =
    !Array.isArray(source) && typeof source === 'object' && source !== null
      ? (source as {uri?: string; headers?: Record<string, string>})
      : undefined;

  const normalizedUri = normalizeUri(sourceObject?.uri);
  const isRemote = !!normalizedUri;
  const requiresAuth = isProtectedApiImage(normalizedUri);
  const imageStyle = imageProps.style;
  const isDefaultAvatar = isDefaultAvatarSource(source);

  useEffect(() => {
    let active = true;

    setIsLoading(isRemote);
    setHasError(false);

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
          if (!token) setIsLoading(false);
        }
      } catch {
        if (active) {
          setAuthorization(null);
          setTokenLoaded(true);
          setIsLoading(false);
        }
      }
    };

    loadToken();

    return () => {
      active = false;
    };
  }, [requiresAuth, normalizedUri, isRemote]);

  useEffect(() => {
    if (!isLoading) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [isLoading, shimmer]);

  // Render bundled default avatars directly, without the wrapper.
  // This preserves the exact frame dimensions and avoids offset/undersized rendering.
  if (isDefaultAvatar) {
    return (
      <Image
        {...imageProps}
        source={source}
        style={imageStyle}
        resizeMode="cover"
      />
    );
  }

  const resolvedSource =
    sourceObject && normalizedUri
      ? {
          ...sourceObject,
          uri: normalizedUri,
          ...(requiresAuth && authorization
            ? {
                headers: {
                  ...sourceObject.headers,
                  Authorization: authorization,
                },
              }
            : {}),
        }
      : source;

  const shimmerTranslate = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-180, 180],
  });

  const showPlaceholder = isRemote && (isLoading || hasError || (requiresAuth && (!tokenLoaded || !authorization)));

  return (
    <View
      style={[
        imageStyle,
        styles.container,
        {overflow: 'hidden'},
      ]}>
      {showPlaceholder && (
        <View
          pointerEvents="none"
          style={styles.placeholder}>
          {!hasError && (
            <Animated.View
              style={[
                styles.shimmer,
                {transform: [{translateX: shimmerTranslate}]},
              ]}
            />
          )}
        </View>
      )}

      {!(requiresAuth && (!tokenLoaded || !authorization)) && !hasError && (
        <Image
          {...imageProps}
          style={StyleSheet.absoluteFill}
          resizeMode={isDefaultAvatar ? 'cover' : imageProps.resizeMode}
          source={resolvedSource as ImageSourcePropType}
          onLoadStart={() => {
            setIsLoading(true);
            imageProps.onLoadStart?.();
          }}
          onLoad={imageProps.onLoad}
          onLoadEnd={() => {
            setIsLoading(false);
            imageProps.onLoadEnd?.();
          }}
          onError={event => {
            setIsLoading(false);
            setHasError(true);
            imageProps.onError?.(event);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: '#D9DDE3',
  },
  placeholder: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#D9DDE3',
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    backgroundColor: 'rgba(255,255,255,0.42)',
  },
});

export default AuthorizedImage;
