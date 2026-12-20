import React, {useEffect, useRef} from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  View,
  Animated,
  Easing,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import GlobalText from './GlobalText';
import {useTheme} from '../context/MainContext';

interface CustomButtonProps {
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  gradient?: boolean;
  loading?: boolean;
  disabled?: boolean;
}

const ButtonLoader: React.FC = () => {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 850,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [rotation]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      accessibilityLabel="در حال بارگذاری"
      style={[styles.loader, {transform: [{rotate}]}]}
    />
  );
};

const CustomButton: React.FC<CustomButtonProps> = ({
  label,
  onPress,
  style,
  textStyle,
  gradient = false,
  loading = false,
  disabled = false,
}) => {
  const {theme} = useTheme();

  return (
    <TouchableOpacity
      onPress={loading || disabled ? undefined : onPress}
      activeOpacity={0.82}
      style={[
        styles.confirmButton,
        style,
        (loading || disabled) && styles.disabledButton,
      ]}
      disabled={loading || disabled}
      accessibilityRole="button"
      accessibilityState={{disabled: loading || disabled, busy: loading}}>
      {gradient && (
        <LinearGradient
          colors={['rgba(255,255,255,0.28)', 'transparent', 'rgba(0,0,0,0.14)']}
          start={{x: 0, y: 0}}
          end={{x: 0, y: 1}}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={styles.buttonContent}>
        <GlobalText
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.buttonText, textStyle]}>
          {label}
        </GlobalText>
        {loading && (
          <View
            pointerEvents="none"
            style={styles.loaderInline}
            accessibilityRole="progressbar"
            accessibilityLabel="در حال بارگذاری">
            <ButtonLoader />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  confirmButton: {
    backgroundColor: '#ff5bfa',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: 48,
    borderWidth: 0.4,
    borderColor: '#c3c5c3ff',
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.78,
  },
  buttonText: {
    fontSize: 15,
    color: '#ffffff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    width: '100%',
  },
  loaderInline: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.28)',
    borderTopColor: '#ffffff',
    borderRightColor: '#ffffff',
  },
});

export default CustomButton;
