import React from 'react';
import {Alert, StyleSheet, TouchableOpacity, View} from 'react-native';
import GlobalText from '../GlobalText';
import AppLoading from '../AppLoading';
import {useTheme} from '../../context/MainContext';
import {
  PersonalityMatchingSource,
  usePersonalityMatchingConsent,
  useSetPersonalityMatchingConsent,
} from '../../api/mutations/personality/useMatchingConsent';

const SOURCE_OPTIONS: {
  source: PersonalityMatchingSource;
  label: string;
  description: string;
}[] = [
  {
    source: 'validated_questionnaire',
    label: 'نتیجه پرسش‌نامه',
    description: 'فقط در صورت اعتبارسنجی مستقل Tier-C و معتبر بودن هر پنج بُعد.',
  },
  {
    source: 'self_authored_profile_and_messages',
    label: 'نتیجه تحلیل متن',
    description: 'فقط در صورت رضایت فعال تحلیل متن و وجود شواهد کافی؛ این برآورد کالیبره‌شده نیست.',
  },
];

export default function PersonalityMatchingConsentCard() {
  const {theme} = useTheme();
  const query = usePersonalityMatchingConsent();
  const mutation = useSetPersonalityMatchingConsent();

  if (
    !query.isLoading &&
    !query.isError &&
    query.data?.visible !== true
  ) {
    return null;
  }

  const toggle = (
    source: PersonalityMatchingSource,
    currentlyEnabled: boolean,
  ) => {
    const nextEnabled = !currentlyEnabled;
    Alert.alert(
      nextEnabled ? 'اجازه استفاده در Matching' : 'لغو اجازه استفاده در Matching',
      nextEnabled
        ? 'فقط نتیجه همین منبع، در صورت واجد شرایط ماندن، برای پیشنهادهای هوشمند استفاده می‌شود. این اجازه مستقل است و هر زمان می‌توانید آن را لغو کنید.'
        : 'اجازه استفاده از همین منبع لغو می‌شود و رضایت منبع دیگر تغییری نمی‌کند.',
      [
        {text: 'بازگشت', style: 'cancel'},
        {
          text: nextEnabled ? 'تأیید' : 'لغو اجازه',
          style: nextEnabled ? 'default' : 'destructive',
          onPress: () => mutation.mutate({source, enabled: nextEnabled}),
        },
      ],
    );
  };

  return (
    <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
      <GlobalText style={[styles.title, {color: theme.colors.text}]}>
        اجازه استفاده از شخصیت‌شناسی در پیشنهادهای هوشمند
      </GlobalText>
      <GlobalText style={[styles.description, {color: theme.colors.text}]}>
        اجازه استفاده از نتیجه پرسش‌نامه و تحلیل متن مستقل است. فقط منابعی نمایش داده می‌شوند که هم شرایط فنی لازم را داشته باشند و هم رضایت بالادستی همان منبع فعال باشد. لغو یک اجازه، اجازه منبع دیگر را تغییر نمی‌دهد.
      </GlobalText>

      {query.isLoading ? (
        <AppLoading size="small" color={theme.colors.primary} />
      ) : query.isError ? (
        <View>
          <GlobalText style={{color: theme.colors.text}}>
            وضعیت اجازه‌ها دریافت نشد؛ تا زمان تأیید وضعیت، استفاده از شخصیت‌شناسی غیرفعال می‌ماند.
          </GlobalText>
          <TouchableOpacity style={styles.retryButton} onPress={() => query.refetch()}>
            <GlobalText style={styles.buttonText}>تلاش دوباره</GlobalText>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {SOURCE_OPTIONS.map(option => {
            const state = option.source === 'validated_questionnaire'
              ? query.data?.questionnaire
              : query.data?.text;

            if (!state?.eligible) return null;

            const checked = state.enabled === true;

            return (
              <TouchableOpacity
                key={option.source}
                style={styles.option}
                disabled={mutation.isPending}
                onPress={() => toggle(option.source, checked)}
                accessibilityRole="checkbox"
                accessibilityState={{checked, disabled: mutation.isPending}}
                accessibilityLabel={option.label}>
                <View style={[
                  styles.checkbox,
                  {
                    borderColor: checked ? theme.colors.primary : theme.colors.border,
                    backgroundColor: checked ? theme.colors.primary : 'transparent',
                  },
                ]}>
                  {checked ? <GlobalText style={styles.checkmark}>✓</GlobalText> : null}
                </View>
                <View style={styles.optionContent}>
                  <GlobalText style={[styles.optionTitle, {color: theme.colors.text}]}>
                    {option.label}
                  </GlobalText>
                  <GlobalText style={[styles.optionDescription, {color: theme.colors.text}]}>
                    {option.description}
                  </GlobalText>
                  <GlobalText style={[styles.state, {color: theme.colors.text}]}>
                    {checked ? 'اجازه فعال است' : 'اجازه غیرفعال است'}
                  </GlobalText>
                </View>
              </TouchableOpacity>
            );
          })}

          {mutation.isPending ? (
            <AppLoading size="small" color={theme.colors.primary} />
          ) : null}
          {mutation.isError ? (
            <GlobalText style={styles.error}>
              ذخیره تغییر انجام نشد. وضعیت قبلی حفظ می‌شود؛ دوباره تلاش کنید.
            </GlobalText>
          ) : null}
          {query.data?.indexRefresh === 'pending' ? (
            <GlobalText style={styles.error}>
              به‌روزرسانی پیشنهادها هنوز کامل نشده است؛ تا تکمیل آن، وضعیت استفاده دوباره بررسی می‌شود.
            </GlobalText>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 14},
  title: {fontSize: 16, fontWeight: 'bold', marginBottom: 8},
  description: {fontSize: 13, lineHeight: 21, marginBottom: 12},
  option: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    paddingVertical: 11,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#999',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 11,
    marginTop: 2,
  },
  checkmark: {color: '#fff', fontSize: 16, fontWeight: 'bold'},
  optionContent: {flex: 1},
  optionTitle: {fontSize: 14, fontWeight: '700', textAlign: 'right'},
  optionDescription: {fontSize: 12, lineHeight: 19, textAlign: 'right', marginTop: 3},
  state: {fontSize: 12, marginTop: 5, textAlign: 'right'},
  retryButton: {padding: 10, marginTop: 8, alignItems: 'center'},
  buttonText: {color: '#246', fontWeight: '600'},
  error: {color: '#b00020', marginTop: 8, fontSize: 12},
});
