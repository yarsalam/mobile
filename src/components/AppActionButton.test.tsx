import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
} from 'react-native';
import AppActionButton from './AppActionButton';

function render(element: React.ReactElement) {
  let tree!: ReturnType<typeof TestRenderer.create>;
  act(() => {
    tree = TestRenderer.create(element);
  });
  return tree;
}

describe('AppActionButton', () => {
  it('renders children and invokes onPress when not loading or disabled', () => {
    const onPress = jest.fn();
    const tree = render(
      <AppActionButton onPress={onPress}>
        <Text>ارسال</Text>
      </AppActionButton>,
    );

    expect(tree.root.findByType(Text).props.children).toBe('ارسال');

    const button = tree.root.findByType(TouchableOpacity);
    expect(button.props.disabled).toBe(false);
    expect(button.props.accessibilityState).toEqual({
      disabled: false,
      busy: false,
    });

    act(() => button.props.onPress());

    expect(onPress).toHaveBeenCalledTimes(1);

    act(() => tree.unmount());
  });

  it('replaces children with a spinner and disables interaction while loading', () => {
    const onPress = jest.fn();
    const tree = render(
      <AppActionButton
        onPress={onPress}
        loading
        indicatorColor="#ffffff"
        indicatorSize="small">
        <Text>ارسال</Text>
      </AppActionButton>,
    );

    expect(tree.root.findAllByType(Text)).toHaveLength(0);

    const indicator = tree.root.findByType(ActivityIndicator);
    expect(indicator.props.size).toBe('small');
    expect(indicator.props.color).toBe('#ffffff');

    const button = tree.root.findByType(TouchableOpacity);
    expect(button.props.disabled).toBe(true);
    expect(button.props.onPress).toBeUndefined();
    expect(button.props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });

    act(() => tree.unmount());
  });

  it('does not invoke onPress when disabled', () => {
    const onPress = jest.fn();
    const tree = render(
      <AppActionButton onPress={onPress} disabled>
        <Text>ارسال</Text>
      </AppActionButton>,
    );

    const button = tree.root.findByType(TouchableOpacity);

    expect(button.props.disabled).toBe(true);
    expect(button.props.onPress).toBeUndefined();

    act(() => tree.unmount());

    expect(onPress).not.toHaveBeenCalled();
  });
});
