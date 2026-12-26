import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {ActivityIndicator, View} from 'react-native';
import AppLoading from './AppLoading';

jest.mock('../context/MainContext', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        primary: '#2563EB',
      },
    },
  }),
}));

function render(element: React.ReactElement) {
  let tree!: ReturnType<typeof TestRenderer.create>;
  act(() => {
    tree = TestRenderer.create(element);
  });
  return tree;
}

describe('AppLoading', () => {
  it('uses the large indicator and theme primary color by default', () => {
    const tree = render(<AppLoading />);

    const indicator = tree.root.findByType(ActivityIndicator);

    expect(indicator.props.size).toBe('large');
    expect(indicator.props.color).toBe('#2563EB');

    act(() => tree.unmount());
  });

  it('supports custom size and color', () => {
    const tree = render(<AppLoading size="small" color="#ffffff" />);

    const indicator = tree.root.findByType(ActivityIndicator);

    expect(indicator.props.size).toBe('small');
    expect(indicator.props.color).toBe('#ffffff');

    act(() => tree.unmount());
  });

  it('exposes an accessible busy progress indicator', () => {
    const tree = render(
      <AppLoading label="در حال ارسال درخواست" testID="app-loading" />,
    );

    const container = tree.root.findByType(View);

    expect(container.props.testID).toBe('app-loading');
    expect(container.props.accessibilityRole).toBe('progressbar');
    expect(container.props.accessibilityState).toEqual({busy: true});
    expect(container.props.accessibilityLabel).toBe('در حال ارسال درخواست');

    act(() => tree.unmount());
  });
});
