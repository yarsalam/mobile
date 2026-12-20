import React, {ReactNode} from 'react';
import {
  ActivityIndicator,
  ColorValue,
  StyleProp,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';

interface AppActionButtonProps {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  loading?: boolean;
  disabled?: boolean;
  indicatorColor?: ColorValue;
  indicatorSize?: 'small' | 'large';
  accessibilityLabel?: string;
}

const AppActionButton: React.FC<AppActionButtonProps> = ({
  children,
  onPress,
  style,
  loading = false,
  disabled = false,
  indicatorColor = '#fff',
  indicatorSize = 'small',
  accessibilityLabel,
}) => {
  const isDisabled = loading || disabled;

  return (
    <TouchableOpacity
      onPress={isDisabled ? undefined : onPress}
      style={style}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{disabled: isDisabled, busy: loading}}>
      {loading ? (
        <ActivityIndicator size={indicatorSize} color={indicatorColor} />
      ) : (
        children
      )}
    </TouchableOpacity>
  );
};

export default AppActionButton;
