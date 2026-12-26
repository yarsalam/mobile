import React from 'react';
import {
  ActivityIndicator,
  ColorValue,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import {useTheme} from '../context/MainContext';

export interface AppLoadingProps {
  size?: 'small' | 'large';
  color?: ColorValue;
  style?: StyleProp<ViewStyle>;
  label?: string;
  testID?: string;
}

const AppLoading: React.FC<AppLoadingProps> = ({
  size = 'large',
  color,
  style,
  label = 'در حال بارگذاری',
  testID,
}) => {
  const {theme} = useTheme();

  return (
    <View
      style={style}
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{busy: true}}
      accessibilityLabel={label}
      testID={testID}>
      <ActivityIndicator
        size={size}
        color={color || theme.colors.primary}
      />
    </View>
  );
};

export default AppLoading;
