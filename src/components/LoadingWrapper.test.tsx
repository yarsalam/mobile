import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {Text, View} from 'react-native';
import LoadingWrapper from './LoadingWrapper';

jest.mock('./DynamicSkeleton', () => {
  const React = require('react');
  const {View} = require('react-native');

  return function MockSkeleton(props: {type: string; count: number}) {
    return React.createElement(View, {
      testID: 'mock-skeleton',
      accessibilityLabel: `${props.type}-${props.count}`,
    });
  };
});

function render(element: React.ReactElement) {
  let tree!: ReturnType<typeof TestRenderer.create>;
  act(() => {
    tree = TestRenderer.create(element);
  });
  return tree;
}

describe('LoadingWrapper request states', () => {
  it('shows skeleton while loading without data', () => {
    const tree = render(
      <LoadingWrapper isLoading hasData={false} skeletonType="feed">
        <Text>DATA</Text>
      </LoadingWrapper>,
    );

    expect(tree.root.findByProps({testID: 'mock-skeleton'}).props.accessibilityLabel)
      .toBe('feed-1');
  });

  it('shows error instead of empty state after a failed request', () => {
    const tree = render(
      <LoadingWrapper
        isLoading={false}
        hasData={false}
        skeletonType="feed"
        errorComponent={<Text>REQUEST_ERROR</Text>}
        emptyComponent={<Text>EMPTY_STATE</Text>}>
        <Text>DATA</Text>
      </LoadingWrapper>,
    );

    expect(tree.root.findAllByType(Text).filter(node => node.props.children === 'REQUEST_ERROR')).toHaveLength(1);
    expect(tree.root.findAllByType(Text).filter(node => node.props.children === 'EMPTY_STATE')).toHaveLength(0);
  });

  it('shows empty state after a successful empty response', () => {
    const tree = render(
      <LoadingWrapper
        isLoading={false}
        hasData={false}
        skeletonType="feed"
        emptyComponent={<Text>EMPTY_STATE</Text>}>
        <Text>DATA</Text>
      </LoadingWrapper>,
    );

    expect(tree.root.findAllByType(Text).filter(node => node.props.children === 'EMPTY_STATE')).toHaveLength(1);
  });

  it('preserves existing data when refresh fails', () => {
    const tree = render(
      <LoadingWrapper
        isLoading={false}
        hasData
        skeletonType="feed"
        errorComponent={<Text>REQUEST_ERROR</Text>}>
        <Text>EXISTING_DATA</Text>
      </LoadingWrapper>,
    );

    expect(tree.root.findAllByType(Text).filter(node => node.props.children === 'EXISTING_DATA')).toHaveLength(1);
    expect(tree.root.findAllByType(Text).filter(node => node.props.children === 'REQUEST_ERROR')).toHaveLength(0);
  });
  it('keeps the skeleton visible during a refresh when no cached data exists', () => {
    const tree = render(
      <LoadingWrapper
        isLoading={false}
        isRefreshing
        hasData={false}
        skeletonType="feed">
        <Text>DATA</Text>
      </LoadingWrapper>,
    );

    expect(tree.root.findByProps({testID: 'mock-skeleton'})).toBeTruthy();
    expect(tree.root.findAllByType(Text)).toHaveLength(0);
  });

  it('keeps existing content visible during a background refresh', () => {
    const tree = render(
      <LoadingWrapper
        isLoading={false}
        isRefreshing
        hasData
        skeletonType="feed">
        <Text>EXISTING_DATA</Text>
      </LoadingWrapper>,
    );

    expect(tree.root.findAllByType(Text).some(node => node.props.children === 'EXISTING_DATA')).toBe(true);
    expect(tree.root.findAllByProps({testID: 'mock-skeleton'})).toHaveLength(0);
  });

});
