import React from 'react';
import renderer, {act} from 'react-test-renderer';
import {Alert, Text, TouchableOpacity} from 'react-native';

import Bfi29QuestionnaireCard from './Bfi29QuestionnaireCard';
import {useTheme} from '../../context/MainContext';
import {
  useBfi29Questionnaire,
  useSetBfi29QuestionnaireConsent,
  useSubmitBfi29Questionnaire,
} from '../../api/mutations/personality/useBfi29Questionnaire';

jest.mock('../../context/MainContext', () => ({
  useTheme: jest.fn(),
}));

jest.mock('../../api/mutations/personality/useBfi29Questionnaire', () => ({
  useBfi29Questionnaire: jest.fn(),
  useSetBfi29QuestionnaireConsent: jest.fn(),
  useSubmitBfi29Questionnaire: jest.fn(),
}));

jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
  buttons?.find(button => ['می‌پذیرم', 'لغو رضایت'].includes(button.text ?? ''))
    ?.onPress?.();
});

const theme = {
  colors: {
    card: '#fff',
    border: '#ddd',
    text: '#111',
    primary: '#246',
  },
  fonts: {primary: 'System'},
};

const mockedUseTheme = useTheme as jest.Mock;
const mockedQuestionnaire = useBfi29Questionnaire as jest.Mock;
const mockedConsent = useSetBfi29QuestionnaireConsent as jest.Mock;
const mockedSubmit = useSubmitBfi29Questionnaire as jest.Mock;

const items = Array.from({length: 29}, (_, index) => ({
  id: index + 1,
  text: `Question ${index + 1}`,
  factor: 'openness',
  reverse: false,
}));

const baseData = {
  enabled: false,
  consent: {policyVersion: null, grantedAt: null, revokedAt: null},
  instrument: {
    items,
    factorLabels: {
      openness: 'گشودگی',
      conscientiousness: 'وظیفه‌شناسی',
      extraversion: 'برون‌گرایی',
      agreeableness: 'توافق‌پذیری',
      neuroticism: 'روان‌رنجوری',
    },
    itemSetNote: 'یادداشت ابزار',
  },
  assessment: null,
};

function textOf(node: renderer.ReactTestInstance): string {
  return node.findAllByType(Text)
    .map(child => String(child.props.children ?? ''))
    .join(' ');
}

function buttonWithText(
  tree: renderer.ReactTestRenderer,
  expected: string,
) {
  return tree.root.findAllByType(TouchableOpacity).find(
    node => textOf(node).includes(expected),
  );
}

describe('BFI-29 questionnaire card UI', () => {
  const consentMutate = jest.fn();
  const submitMutate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseTheme.mockReturnValue({theme});
    mockedConsent.mockReturnValue({
      mutate: consentMutate,
      isPending: false,
      isError: false,
    });
    mockedSubmit.mockReturnValue({
      mutate: submitMutate,
      isPending: false,
      isError: false,
    });
    mockedQuestionnaire.mockReturnValue({
      data: baseData,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
  });

  it('requests independent consent before showing the questionnaire', () => {
    let tree!: renderer.ReactTestRenderer;

    act(() => {
      tree = renderer.create(<Bfi29QuestionnaireCard />);
    });

    const grant = buttonWithText(tree, 'مطالعه توضیحات و اعلام رضایت');
    expect(grant).toBeDefined();

    act(() => {
      grant!.props.onPress();
    });

    expect(Alert.alert).toHaveBeenCalled();
    expect(consentMutate).toHaveBeenCalledWith(true);
  });

  it('shows 29 questions after consent and submits all answers', async () => {
    mockedQuestionnaire.mockReturnValue({
      data: {...baseData, enabled: true},
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });

    let tree!: renderer.ReactTestRenderer;

    await act(async () => {
      tree = renderer.create(<Bfi29QuestionnaireCard />);
      await Promise.resolve();
    });

    const start = buttonWithText(tree, 'شروع پرسش‌نامه ۲۹ گویه‌ای');
    expect(start).toBeDefined();

    act(() => {
      start!.props.onPress();
    });

    const radios = tree.root
      .findAllByType(TouchableOpacity)
      .filter(node => node.props.accessibilityRole === 'radio');

    expect(radios).toHaveLength(29 * 5);

    act(() => {
      radios.forEach((radio, index) => {
        if (index % 5 === 0) {
          radio.props.onPress();
        }
      });
    });

    const submit = buttonWithText(tree, 'ثبت پاسخ‌ها و محاسبه نتیجه');
    expect(submit).toBeDefined();

    act(() => {
      submit!.props.onPress();
    });

    expect(submitMutate).toHaveBeenCalledTimes(1);

    const answers = submitMutate.mock.calls[0][0];
    expect(Object.keys(answers)).toHaveLength(29);
    expect(Object.values(answers).every(value => value === 1)).toBe(true);
  });

  it('renders an assessment safely when the API omits its date and scores', () => {
    mockedQuestionnaire.mockReturnValue({
      data: {
        ...baseData,
        enabled: true,
        assessment: {
          answers: {},
        },
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });

    let tree!: renderer.ReactTestRenderer;

    act(() => {
      tree = renderer.create(<Bfi29QuestionnaireCard />);
    });

    expect(tree.root.findAllByType(Text).some(
      node => String(node.props.children ?? '').includes('تاریخ نامشخص'),
    )).toBe(true);

    expect(buttonWithText(tree, 'تکمیل دوباره یا ویرایش پاسخ‌ها')).toBeDefined();
  });

  it('requests independent revocation when the user withdraws consent', () => {
    mockedQuestionnaire.mockReturnValue({
      data: {
        ...baseData,
        enabled: true,
        assessment: {
          assessedAt: '2026-12-16T10:00:00.000Z',
          answers: {},
          scores: {openness: 3},
        },
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });

    let tree!: renderer.ReactTestRenderer;

    act(() => {
      tree = renderer.create(<Bfi29QuestionnaireCard />);
    });

    expect(tree.root.findAllByType(Text).some(
      node => String(node.props.children ?? '').includes('نتیجه کمکی'),
    )).toBe(true);

    const revoke = buttonWithText(tree, 'لغو رضایت');
    expect(revoke).toBeDefined();

    act(() => {
      revoke!.props.onPress();
    });

    expect(consentMutate).toHaveBeenCalledWith(false);
  });
});
