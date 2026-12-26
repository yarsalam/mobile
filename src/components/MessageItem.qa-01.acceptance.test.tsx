import React from 'react';
import {act, create} from 'react-test-renderer';
import {TouchableOpacity} from 'react-native';
import type {GroupedMessageDto} from '../../types/messageType';
import MessageItem from './MessageItem';

const mockNavigate = jest.fn();
const mockShowToast = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({navigate: mockNavigate}),
}));

jest.mock('../context/ToastContext', () => ({
  useToast: () => ({showToast: mockShowToast}),
}));

jest.mock('./GlobalText', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({children}: {children: React.ReactNode}) =>
      React.createElement(React.Fragment, null, children),
  };
});

jest.mock('./image/AuthorizedImage', () => ({
  __esModule: true,
  default: () => null,
}));

const baseData: GroupedMessageDto = {
  userId: 42,
  name: 'Target User',
  avatar: undefined,
  lastMessageSnippet: 'Hello',
  lastMessageDate: '2026-12-07',
  lastMessageTime: '12:00',
  isFree: true,
  unread: false,
  blockedByMe: false,
  blockedMe: false,
  adminBlocked: false,
  resigned: false,
  isBlocked: false,
  isSuspended: false,
  isResigned: false,
  isAdminBlocked: false,
  lastFreeMessageDate: '2026-12-07',
  lastFreeMessageTime: '12:00',
  lastPaidMessageDate: '2026-12-07',
  lastPaidMessageTime: '12:00',
  unreadFreeMessagesCount: 0,
  unreadPaidMessagesCount: 0,
};

describe('QA-01 ID-021 — Message entry point', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('navigates to Chat with the target user ID and nickname', () => {
    let renderer: any;

    act(() => {
      renderer = create(<MessageItem data={baseData} />);
    });

    act(() => {
      renderer.root.findByType(TouchableOpacity).props.onPress();
    });

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('Chat', {
      userId: 42,
      nickname: 'Target User',
    });
    expect(mockShowToast).not.toHaveBeenCalled();

    act(() => renderer.unmount());
  });

  it.each([
    ['adminBlocked', 'کاربر توسط مدیریت مسدود شده است.'],
    ['resigned', 'کاربر انصراف داده است.'],
    ['blockedByMe', 'شما کاربر را مسدود کرده‌اید.'],
    ['blockedMe', 'کاربر شما را مسدود کرده است.'],
  ] as const)(
    'does not navigate when %s is true',
    (blockedState, expectedToast) => {
      const data = {
        ...baseData,
        [blockedState]: true,
      } as GroupedMessageDto;

      let renderer: any;

      act(() => {
        renderer = create(<MessageItem data={data} />);
      });

      act(() => {
        renderer.root.findByType(TouchableOpacity).props.onPress();
      });

      expect(mockNavigate).not.toHaveBeenCalled();
      expect(mockShowToast).toHaveBeenCalledTimes(1);
      expect(mockShowToast).toHaveBeenCalledWith(expectedToast, 'error');

      act(() => renderer.unmount());
    },
  );
});
