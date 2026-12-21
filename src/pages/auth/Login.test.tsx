import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {TextInput, View} from 'react-native';
import {MainProvider} from '../../context/MainContext';
import Login from './Login';
import {useLoginMutation} from '../../api/auth/mutations/useLoginutation';

jest.mock('../../api/auth/mutations/useLoginutation', () => ({
  useLoginMutation: jest.fn(),
}));
jest.mock('../../components/FormInput', () => {
  const ReactModule = require('react');
  const {TextInput: NativeTextInput} = require('react-native');
  return ({value, onChange, placeholder, secureTextEntry}: any) =>
    ReactModule.createElement(NativeTextInput, {
      testID: placeholder,
      value: value ?? '',
      onChangeText: onChange,
      secureTextEntry,
    });
});
jest.mock('../../components/ToastHandler', () => () => null);
jest.mock('../../components/image/MainImage', () => () => null);
jest.mock('../../components/FormCard', () => {
  const ReactModule = require('react');
  const {View: NativeView} = require('react-native');
  return ({children}: any) => ReactModule.createElement(NativeView, null, children);
});
jest.mock('../../theme/Layout', () => {
  const ReactModule = require('react');
  const {View: NativeView} = require('react-native');
  return ({children}: any) => ReactModule.createElement(NativeView, null, children);
});

const mockedUseLoginMutation = useLoginMutation as jest.Mock;

function renderLogin(mutate: jest.Mock) {
  mockedUseLoginMutation.mockReturnValue({mutate, isPending: false});
  let tree!: ReturnType<typeof TestRenderer.create>;
  act(() => {
    tree = TestRenderer.create(
      <MainProvider>
        <Login navigation={{navigate: jest.fn()} as any} route={{} as any} />
      </MainProvider>,
    );
  });
  return tree;
}

describe('Login form submission', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('submits a valid Persian mobile number through the button and normalizes it', async () => {
    const mutate = jest.fn();
    const tree = renderLogin(mutate);

    act(() => {
      tree.root.findByProps({testID: 'شماره موبایل'}).props.onChangeText('۰۹۱۲۳۴۵۶۷۸۹');
      tree.root.findByProps({testID: 'رمز عبور'}).props.onChangeText('secret');
    });

    const button = tree.root.findAllByProps({accessibilityRole: 'button'}).find(
      node => node.props.accessibilityState?.busy === false,
    );
    expect(button).toBeDefined();

    await act(async () => {
      button!.props.onPress();
      await Promise.resolve();
    });

    expect(mutate).toHaveBeenCalledWith({
      phone: '09123456789',
      password: 'secret',
    });

    act(() => tree.unmount());
  });

  it('does not call the login mutation when the phone is invalid', async () => {
    const mutate = jest.fn();
    const tree = renderLogin(mutate);

    act(() => {
      tree.root.findByProps({testID: 'شماره موبایل'}).props.onChangeText('123');
      tree.root.findAllByType(TextInput)[1].props.onChangeText('secret');
    });

    const button = tree.root.findAllByProps({accessibilityRole: 'button'}).find(
      node => node.props.accessibilityState?.busy === false,
    );

    await act(async () => {
      button!.props.onPress();
      await Promise.resolve();
    });

    expect(mutate).not.toHaveBeenCalled();
    act(() => tree.unmount());
  });
});
