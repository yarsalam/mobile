export interface SuggestionReasonComponents {
  mutualPreferenceIncluded?: boolean;
  profileIncluded?: boolean;
  semanticIncluded?: boolean;
  personalityIncluded?: boolean;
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

  return {
    detailsAvailable: true,
    criteria,
    personality: components.personalityIncluded
      ? 'شخصیت‌شناسی در سازگاری دخیل بوده است؛ فقط به این دلیل که هر دو نفر رضایت مستقل Matching و منبع واجد شرایط و اعتبارسنجی‌شده داشته‌اند.'
      : 'شخصیت‌شناسی در این پیشنهاد استفاده نشده است؛ شرایط لازم برای هر دو نفر هم‌زمان برقرار نبوده است. سایر معیارهای معتبر بدون جریمه ادامه دارند.',
  };
}
