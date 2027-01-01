export interface SuggestionReasonComponents {
  mutualPreferenceIncluded?: boolean;
  profileIncluded?: boolean;
  semanticIncluded?: boolean;
  personalityIncluded?: boolean;
  personalityFit?: number | null;
  personalitySignalType?: 'tier_c' | 'text_estimate_uncalibrated' | string | null;
  behaviorIncluded?: boolean;
  geoIncluded?: boolean;
  trustIncluded?: boolean;
  probabilityIncluded?: boolean;
  phaseIncluded?: boolean;
}

export interface SuggestionReason {
  detailsAvailable: boolean;
  criteria: string[];
  personality: string;
}

export function buildSuggestionReason(
  components?: SuggestionReasonComponents | null,
): SuggestionReason {
  if (!components) {
    return {
      detailsAvailable: false,
      criteria: [],
      personality: 'وضعیت استفاده از شخصیت‌شناسی در این پیشنهاد از پاسخ فعلی سرور مشخص نیست.',
    };
  }

  const criteria: string[] = [];
  if (components.mutualPreferenceIncluded) criteria.push('تناسب ترجیحات دوطرفه');
  if (components.profileIncluded) criteria.push('اطلاعات و ویژگی‌های ثبت‌شده در پروفایل');
  if (components.semanticIncluded) criteria.push('هم‌پوشانی معنایی علایق و توضیحات');
  if (components.behaviorIncluded) criteria.push('الگوهای تعامل قابل استفاده');
  if (components.geoIncluded) criteria.push('تناسب موقعیت مکانی');
  if (components.trustIncluded) criteria.push('سیگنال‌های معتبر اعتماد');
  if (components.probabilityIncluded) criteria.push('شواهد معتبر تعامل متقابل');
  if (components.phaseIncluded) criteria.push('تناسب مرحله فعالیت');

  const hasPersonalityScore =
    typeof components.personalityFit === 'number' &&
    Number.isFinite(components.personalityFit);
  const personalityWasUsed =
    components.personalityIncluded === true || hasPersonalityScore;

  let personality: string;

  if (components.personalityIncluded === true && !hasPersonalityScore && !components.personalitySignalType) {
    personality =
      'طبق اعلام سرور، سیگنال شخصیت‌شناسی در امتیاز سازگاری این پیشنهاد دخیل بوده است؛ اما نوع و منبع سیگنال در پاسخ مشخص نشده است.';
  } else if (personalityWasUsed && components.personalitySignalType === 'combined') {
    personality =
      'سیگنال شخصیت‌شناسی مبتنی بر پرسش‌نامه و تحلیل متون، هر دو در امتیاز سازگاری این پیشنهاد استفاده شده‌اند. برآورد متنی تخمینی و غیرکالیبره است.';
  } else if (personalityWasUsed && components.personalitySignalType === 'text_estimate_uncalibrated') {
    personality =
      'سیگنال شخصیت‌شناسی مبتنی بر تحلیل متون در امتیاز سازگاری این پیشنهاد استفاده شده است. این برآورد تخمینی و غیرکالیبره است و به معنی تأیید اعتبارسنجی‌شده Tier-C یا استفاده از پرسش‌نامه نیست.';
  } else if (personalityWasUsed && components.personalitySignalType === 'tier_c') {
    personality =
      'سیگنال شخصیت‌شناسی اعتبارسنجی‌شده Tier-C در امتیاز سازگاری این پیشنهاد استفاده شده است.';
  } else if (personalityWasUsed) {
    personality =
      'امتیاز شخصیت‌شناسی در پاسخ سرور وجود دارد، اما نوع سیگنال آن مشخص نیست؛ بنابراین جزئیات منبع قابل تأیید نیست.';
  } else if (components.personalityIncluded === true) {
    personality =
      'طبق اعلام سرور، سیگنال شخصیت‌شناسی در امتیاز سازگاری این پیشنهاد دخیل بوده است؛ اما نوع و منبع سیگنال در پاسخ مشخص نشده است.';
  } else if (components.personalityIncluded === false) {
    personality =
      'شخصیت‌شناسی در این پیشنهاد استفاده نشده است؛ سایر معیارهای معتبر بدون جریمه ادامه دارند.';
  } else {
    personality =
      'وضعیت استفاده از شخصیت‌شناسی در این پیشنهاد از پاسخ فعلی سرور مشخص نیست.';
  }

  return {
    detailsAvailable: true,
    criteria: criteria.slice(0, 3),
    personality,
  };
}
