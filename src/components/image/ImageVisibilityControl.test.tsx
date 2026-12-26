import React from 'react';
import {act, create} from 'react-test-renderer';
import ImageVisibilityControl from './ImageVisibilityControl';

jest.mock('../GlobalText', () => {
  const React = require('react');

  return {
    __esModule: true,
    default: ({children}: {children: any}) =>
      React.createElement(React.Fragment, null, children),
  };
});


describe('ImageVisibilityControl', () => {
  it('renders the three supported visibility choices', () => {
    let renderer: any;

    act(() => {
      renderer = create(
        <ImageVisibilityControl
          visibility="private"
          onChange={jest.fn()}
        />,
      );
    });

    expect(
      renderer.root.findByProps({
        accessibilityLabel: 'نمایش خصوصی',
      }),
    ).toBeTruthy();

    expect(
      renderer.root.findByProps({
        accessibilityLabel: 'نمایش عمومی',
      }),
    ).toBeTruthy();

    expect(
      renderer.root.findByProps({
        accessibilityLabel: 'نمایش برای مخاطبان گفتگو',
      }),
    ).toBeTruthy();
  });

  it('marks the current visibility and reports a new selection', () => {
    const onChange = jest.fn();
    let renderer: any;

    act(() => {
      renderer = create(
        <ImageVisibilityControl
          visibility="private"
          onChange={onChange}
        />,
      );
    });

    expect(
      renderer.root.findByProps({
        accessibilityLabel: 'نمایش خصوصی',
      }).props.accessibilityState.selected,
    ).toBe(true);

    act(() => {
      renderer.root.findByProps({
        accessibilityLabel: 'نمایش عمومی',
      }).props.onPress();
    });

    expect(onChange).toHaveBeenCalledWith('public');
  });

  it('disables all choices while saving', () => {
    let renderer: any;

    act(() => {
      renderer = create(
        <ImageVisibilityControl
          visibility="chat_contacts"
          disabled
          onChange={jest.fn()}
        />,
      );
    });

    const labels = [
      'نمایش خصوصی',
      'نمایش عمومی',
      'نمایش برای مخاطبان گفتگو',
    ];

    labels.forEach(label => {
      const button = renderer.root.findByProps({
        accessibilityLabel: label,
      });

      expect(button.props.disabled).toBe(true);
      expect(button.props.accessibilityState.disabled).toBe(true);
    });
  });

  it('shows selected-users state without offering it as a new choice', () => {
    let renderer: any;

    act(() => {
      renderer = create(
        <ImageVisibilityControl
          visibility="selected_users"
          onChange={jest.fn()}
        />,
      );
    });

    expect(
      renderer.root.findByProps({
        accessibilityLabel: 'نمایش خصوصی',
      }).props.accessibilityState.selected,
    ).toBe(false);

    expect(
      renderer.root.findAll(
        (node: any) =>
          node.props.accessibilityLabel === 'نمایش کاربران منتخب',
      ),
    ).toHaveLength(0);
  });
});
