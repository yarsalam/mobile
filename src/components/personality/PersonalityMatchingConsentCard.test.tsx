import React from 'react';
import renderer, {act} from 'react-test-renderer';
import {Alert, Text, TouchableOpacity} from 'react-native';

import PersonalityMatchingConsentCard from './PersonalityMatchingConsentCard';
import {useTheme} from '../../context/MainContext';
import {
  usePersonalityMatchingConsent,
  useSetPersonalityMatchingConsent,
} from '../../api/mutations/personality/useMatchingConsent';

jest.mock('../../context/MainContext', () => ({useTheme: jest.fn()}));
jest.mock('../../api/mutations/personality/useMatchingConsent', () => ({
  usePersonalityMatchingConsent: jest.fn(),
  useSetPersonalityMatchingConsent: jest.fn(),
}));

jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
  buttons?.find(button => ['تأیید', 'لغو اجازه'].includes(button.text ?? ''))
    ?.onPress?.();
});

const theme = {
  colors: {card: '#fff', border: '#ddd', text: '#111', primary: '#246'},
  fonts: {primary: 'System'},
};
const mockedUseTheme = useTheme as jest.Mock;
const mockedQuery = usePersonalityMatchingConsent as jest.Mock;
const mockedMutation = useSetPersonalityMatchingConsent as jest.Mock;

function textOf(node: renderer.ReactTestInstance): string {
  return node.findAllByType(Text)
    .map(child => String(child.props.children ?? ''))
    .join(' ');
}

function checkbox(tree: renderer.ReactTestRenderer, label: string) {
  return tree.root.findAllByType(TouchableOpacity).find(
    node => node.props.accessibilityRole === 'checkbox' &&
      node.props.accessibilityLabel === label,
  );
}

describe('independent personality Matching consent checkboxes', () => {
  const mutate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseTheme.mockReturnValue({theme});
    mockedMutation.mockReturnValue({mutate, isPending: false, isError: false});
  });

  it('hides the entire card when neither source is eligible', () => {
    mockedQuery.mockReturnValue({
      data: {
        visible: false,
        questionnaire: {eligible: false, enabled: false},
        text: {eligible: false, enabled: false, calibrated: false},
      },
      isLoading: false,
      isError: false,
    });

    let tree!: renderer.ReactTestRenderer;
    act(() => { tree = renderer.create(<PersonalityMatchingConsentCard />); });

    expect(tree.toJSON()).toBeNull();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('shows only the eligible questionnaire checkbox', () => {
    mockedQuery.mockReturnValue({
      data: {
        visible: true,
        questionnaire: {eligible: true, enabled: false},
        text: {eligible: false, enabled: false, calibrated: false},
      },
      isLoading: false,
      isError: false,
    });

    let tree!: renderer.ReactTestRenderer;
    act(() => { tree = renderer.create(<PersonalityMatchingConsentCard />); });

    expect(checkbox(tree, 'نتیجه پرسش‌نامه')).toBeDefined();
    expect(checkbox(tree, 'نتیجه تحلیل متن')).toBeUndefined();
  });

  it('shows only the eligible text checkbox', () => {
    mockedQuery.mockReturnValue({
      data: {
        visible: true,
        questionnaire: {eligible: false, enabled: false},
        text: {eligible: true, enabled: false, calibrated: false},
      },
      isLoading: false,
      isError: false,
    });

    let tree!: renderer.ReactTestRenderer;
    act(() => { tree = renderer.create(<PersonalityMatchingConsentCard />); });

    expect(checkbox(tree, 'نتیجه پرسش‌نامه')).toBeUndefined();
    expect(checkbox(tree, 'نتیجه تحلیل متن')).toBeDefined();
    expect(textOf(tree.root)).toContain('کالیبره‌شده نیست');
  });

  it('updates questionnaire consent without changing text consent', () => {
    mockedQuery.mockReturnValue({
      data: {
        visible: true,
        questionnaire: {eligible: true, enabled: false},
        text: {eligible: true, enabled: true, calibrated: false},
      },
      isLoading: false,
      isError: false,
    });

    let tree!: renderer.ReactTestRenderer;
    act(() => { tree = renderer.create(<PersonalityMatchingConsentCard />); });

    act(() => { checkbox(tree, 'نتیجه پرسش‌نامه')!.props.onPress(); });

    expect(mutate).toHaveBeenCalledWith({
      source: 'validated_questionnaire',
      enabled: true,
    });
  });

  it('revokes text consent independently', () => {
    mockedQuery.mockReturnValue({
      data: {
        visible: true,
        questionnaire: {eligible: true, enabled: true},
        text: {eligible: true, enabled: true, calibrated: false},
      },
      isLoading: false,
      isError: false,
    });

    let tree!: renderer.ReactTestRenderer;
    act(() => { tree = renderer.create(<PersonalityMatchingConsentCard />); });

    act(() => { checkbox(tree, 'نتیجه تحلیل متن')!.props.onPress(); });

    expect(mutate).toHaveBeenCalledWith({
      source: 'self_authored_profile_and_messages',
      enabled: false,
    });
  });
});
