import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {Text, TouchableOpacity} from 'react-native';
import {MainProvider} from '../context/MainContext';
import CustomButton from './CustomButtonProps';

type TestButtonProps = Omit<
  React.ComponentProps<typeof CustomButton>,
  'label'
>;

function renderButton(props: TestButtonProps) {
  let tree!: ReturnType<typeof TestRenderer.create>;
  act(() => {
    tree = TestRenderer.create(
      <MainProvider>
        <CustomButton label="ورود" {...props} />
      </MainProvider>,
    );
  });
  return tree;
}

describe('CustomButtonProps', () => {
  it('forwards a press when idle', () => {
    const onPress = jest.fn();
    const tree = renderButton({onPress});

    const button = tree.root.findByType(TouchableOpacity);
    expect(button.props.disabled).toBe(false);
    act(() => button.props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);

    act(() => tree.unmount());
  });

  it('blocks presses while loading and restores them after loading ends', () => {
    const onPress = jest.fn();
    const tree = renderButton({onPress, loading: true});

    let button = tree.root.findByType(TouchableOpacity);
    expect(button.props.disabled).toBe(true);
    expect(button.props.accessibilityState).toEqual({disabled: true, busy: true});
    expect(
      tree.root.findAllByProps({accessibilityLabel: 'در حال بارگذاری'}).length,
    ).toBeGreaterThan(0);
    expect(onPress).not.toHaveBeenCalled();

    act(() => {
      tree.update(
        <MainProvider>
          <CustomButton label="ورود" onPress={onPress} loading={false} />
        </MainProvider>,
      );
    });

    button = tree.root.findByType(TouchableOpacity);
    expect(button.props.disabled).toBe(false);
    act(() => button.props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);

    act(() => tree.unmount());
  });

  it('does not forward presses when explicitly disabled', () => {
    const onPress = jest.fn();
    const tree = renderButton({onPress, disabled: true});
    const button = tree.root.findByType(TouchableOpacity);

    expect(button.props.disabled).toBe(true);
    expect(button.props.onPress).toBeUndefined();
    expect(tree.root.findByType(Text).props.children).toBe('ورود');

    act(() => tree.unmount());
    expect(onPress).not.toHaveBeenCalled();
  });
});
