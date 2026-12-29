import {buildSuggestionReason} from './suggestionReason';

describe('buildSuggestionReason', () => {
  it('explains personality use only when the backend confirms both sides were eligible', () => {
    const reason = buildSuggestionReason({
      mutualPreferenceIncluded: true,
      profileIncluded: true,
      personalityIncluded: true,
      semanticIncluded: false,
    });

    expect(reason.detailsAvailable).toBe(true);
    expect(reason.criteria).toEqual([
      'تناسب ترجیحات دوطرفه',
      'اطلاعات و ویژگی‌های ثبت‌شده در پروفایل',
    ]);
    expect(reason.personality).toContain('طبق اعلام سرور');
  });

  it('clearly says personality was omitted when either side was not eligible', () => {
    const reason = buildSuggestionReason({
      mutualPreferenceIncluded: true,
      personalityIncluded: false,
      behaviorIncluded: true,
    });

    expect(reason.personality).toContain('شخصیت‌شناسی در این پیشنهاد استفاده نشده');
    expect(reason.personality).toContain('بدون جریمه');
    expect(reason.criteria).toContain('الگوهای تعامل قابل استفاده');
  });

  it('does not infer personality eligibility when score details are absent', () => {
    const reason = buildSuggestionReason(undefined);

    expect(reason.detailsAvailable).toBe(false);
    expect(reason.personality).toContain('مشخص نیست');
  });
});


describe('personality signal explanation', () => {
  it('explains an uncalibrated text personality signal when its score is present', () => {
    const reason = buildSuggestionReason({
      personalityFit: 0.9,
      personalitySignalType: 'text_estimate_uncalibrated',
    });

    expect(reason.personality).toContain('تحلیل متون');
    expect(reason.personality).toContain('غیرکالیبره');
    expect(reason.personality).not.toContain('استفاده نشده');
  });

  it('explains combined questionnaire and text sources when both contribute to compatibility', () => {
    const reason = buildSuggestionReason({
      personalityFit: 0.82,
      personalitySignalType: 'combined',
    });

    expect(reason.personality).toContain('پرسش‌نامه و تحلیل متون');
    expect(reason.personality).toContain('هر دو');
    expect(reason.personality).toContain('غیرکالیبره');
  });

  it('identifies a Tier-C personality signal when its score is present', () => {
    const reason = buildSuggestionReason({
      personalityFit: 0.8,
      personalitySignalType: 'tier_c',
    });

    expect(reason.personality).toContain('Tier-C');
    expect(reason.personality).not.toContain('استفاده نشده');
  });
});


describe('public recommendation reason contract', () => {
  it('limits visible reasons to at most three and does not need internal numeric scores', () => {
    const reason = buildSuggestionReason({
      mutualPreferenceIncluded: true, profileIncluded: true, behaviorIncluded: true,
      geoIncluded: true, personalityIncluded: true, personalitySignalType: 'combined',
    });
    expect(reason.criteria).toHaveLength(3);
    expect(reason.personality).toContain('پرسش‌نامه و تحلیل متون');
  });
});
