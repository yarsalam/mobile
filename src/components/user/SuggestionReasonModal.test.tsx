import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {Modal, Text} from 'react-native';
import SuggestionReasonModal from './SuggestionReasonModal';

describe('SuggestionReasonModal', () => {
  it('shows backend-confirmed criteria and personality eligibility', () => {
    let tree!: ReturnType<typeof TestRenderer.create>;
    act(() => {
      tree = TestRenderer.create(
        <SuggestionReasonModal
          visible
          nickname="کاربر نمونه"
          components={{
            mutualPreferenceIncluded: true,
            profileIncluded: true,
            personalityIncluded: false,
          }}
          onClose={jest.fn()}
        />,
      );
    });

    expect(tree.root.findByType(Modal).props.visible).toBe(true);
    const collectText = (value: unknown): string => {
      if (Array.isArray(value)) return value.map(collectText).join(' ');
      return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
    };
    const text = tree.root.findAllByType(Text)
      .map(node => collectText(node.props.children))
      .join(' ');
    expect(text).toContain('تناسب ترجیحات دوطرفه');
    expect(text).toContain('اطلاعات و ویژگی‌های ثبت‌شده در پروفایل');
    expect(text).toContain('شخصیت‌شناسی در این پیشنهاد استفاده نشده است');
    expect(text).toContain('بدون جریمه');

    act(() => tree.unmount());
  });

  it('does not invent a reason when the backend omitted score details', () => {
    let tree!: ReturnType<typeof TestRenderer.create>;
    act(() => {
      tree = TestRenderer.create(
        <SuggestionReasonModal
          visible
          nickname="کاربر نمونه"
          onClose={jest.fn()}
        />,
      );
    });

    const collectText = (value: unknown): string => {
      if (Array.isArray(value)) return value.map(collectText).join(' ');
      return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
    };
    const text = tree.root.findAllByType(Text)
      .map(node => collectText(node.props.children))
      .join(' ');
    expect(text).toContain('جزئیات معیارهای امتیازدهی از پاسخ سرور دریافت نشد');
    expect(text).toContain('مشخص نیست');

    act(() => tree.unmount());
  });

  it('calls onClose from the close action', () => {
    const onClose = jest.fn();
    let tree!: ReturnType<typeof TestRenderer.create>;
    act(() => {
      tree = TestRenderer.create(
        <SuggestionReasonModal visible nickname="کاربر نمونه" onClose={onClose} />,
      );
    });

    const close = tree.root.findAllByProps({accessibilityLabel: 'بستن'})[0];
    act(() => close.props.onPress());
    expect(onClose).toHaveBeenCalledTimes(1);

    act(() => tree.unmount());
  });
});
