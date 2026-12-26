import React from 'react';
import {act, create} from 'react-test-renderer';
import {TouchableOpacity} from 'react-native';

const mockRefreshFeed = jest.fn();
const mockRefetchSuggestions = jest.fn();
const mockRegisterStep = jest.fn();
const mockStartTour = jest.fn();

jest.mock('../../api/intractions/mutations/intractionsMutation', () => ({
  useFeed: () => ({
    feed: [],
    isLoading: false,
    isRefreshing: false,
    error: new Error('feed unavailable'),
    refreshFeed: mockRefreshFeed,
    handleLike: jest.fn(),
    handleSuperLike: jest.fn(),
    handlePass: jest.fn(),
    handleDismissPromotion: jest.fn(),
    handlePromotionClick: jest.fn(),
  }),
}));

jest.mock('../../api/mutations/useSuggestionsList', () => ({
  useSuggestionsList: () => ({
    data: [],
    isLoading: false,
    isFetching: false,
    isError: true,
    refetch: mockRefetchSuggestions,
  }),
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({navigate: jest.fn()}),
  useFocusEffect: () => undefined,
}));

jest.mock('../../context/MainContext', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        border: '#ccc',
        card: '#fff',
        text: '#111',
      },
    },
  }),
}));

jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({user: {id: 42}}),
}));

jest.mock('../../api/intractions/mutations/useLikeMutation', () => ({
  useLikeMutation: () => ({mutate: jest.fn()}),
}));

jest.mock('../../api/intractions/mutations/useSuperLikeMutation', () => ({
  useSuperLikeMutation: () => ({mutate: jest.fn()}),
}));

jest.mock('../../api/intractions/mutations/usePassMutation', () => ({
  usePassMutation: () => ({mutate: jest.fn()}),
}));

jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({invalidateQueries: jest.fn()}),
}));

jest.mock('../../utils/imageUtils', () => ({
  getUserAvatarSource: jest.fn(() => null),
}));

jest.mock('../GlobalText', () => {
  const React = require('react');
  const {Text} = require('react-native');
  return {
    __esModule: true,
    default: ({children}: {children: React.ReactNode}) =>
      React.createElement(Text, null, children),
  };
});

jest.mock('../LoadingWrapper', () => {
  const React = require('react');
  const {View} = require('react-native');
  return {
    __esModule: true,
    default: ({
      isLoading,
      isRefreshing,
      errorComponent,
      children,
    }: {
      isLoading: boolean;
      isRefreshing?: boolean;
      errorComponent?: React.ReactNode;
      children: React.ReactNode;
    }) =>
      isLoading || isRefreshing
        ? React.createElement(View, {testID: 'retry-loading'})
        : errorComponent || children,
  };
});

jest.mock('../hints/HintTourContext', () => ({
  useHintTour: () => ({
    registerStep: mockRegisterStep,
    startTour: mockStartTour,
  }),
}));

jest.mock('./UserCard', () => ({
  __esModule: true,
  default: () => null,
  CARD_WIDTH: 100,
}));

jest.mock('../PromotionCard', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../image/AuthorizedImage', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../EmptyState', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../../lib/promotionAnalytics', () => ({
  trackPromotionClickInBackground: jest.fn(),
}));

import FeedSlider from './FeedSlider';
import SuggestionsList from './SuggestionsList';

describe('Package 1 — feed and suggestions retry wiring', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRefreshFeed.mockResolvedValue({});
    mockRefetchSuggestions.mockResolvedValue({});
  });

  it('calls refreshFeed when the feed retry button is pressed', () => {
    let renderer: ReturnType<typeof create>;

    act(() => {
      renderer = create(<FeedSlider />);
    });

    const retryButton = renderer!.root.findByProps({
      accessibilityRole: 'button',
    });

    act(() => {
      retryButton.props.onPress();
    });

    expect(mockRefreshFeed).toHaveBeenCalledTimes(1);
    act(() => renderer!.unmount());
  });

  it('calls refetch when the suggestions retry button is pressed', () => {
    let renderer: ReturnType<typeof create>;

    act(() => {
      renderer = create(<SuggestionsList />);
    });

    const retryButton = renderer!.root.findByProps({
      accessibilityRole: 'button',
    });

    act(() => {
      retryButton.props.onPress();
    });

    expect(mockRefetchSuggestions).toHaveBeenCalledTimes(1);
    act(() => renderer!.unmount());
  });

  it('shows loading instead of the stale error while feed retry is fetching', () => {
    const {useFeed} = require('../../api/intractions/mutations/intractionsMutation');
    const original = useFeed;

    jest.spyOn(
      require('../../api/intractions/mutations/intractionsMutation'),
      'useFeed',
    ).mockImplementation(() => ({
      ...original(),
      isRefreshing: true,
    }));

    let renderer: ReturnType<typeof create>;
    act(() => {
      renderer = create(<FeedSlider />);
    });

    expect(renderer!.root.findByProps({testID: 'retry-loading'})).toBeTruthy();
    act(() => renderer!.unmount());
  });

  it('shows loading instead of the stale error while suggestions retry is fetching', () => {
    jest.spyOn(
      require('../../api/mutations/useSuggestionsList'),
      'useSuggestionsList',
    ).mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: true,
      isError: true,
      refetch: mockRefetchSuggestions,
    });

    let renderer: ReturnType<typeof create>;
    act(() => {
      renderer = create(<SuggestionsList />);
    });

    expect(renderer!.root.findByProps({testID: 'retry-loading'})).toBeTruthy();
    act(() => renderer!.unmount());
  });
});
