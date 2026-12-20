import React, {useEffect, useState} from 'react';
import {Alert, StyleSheet, TouchableOpacity, View} from 'react-native';
import GlobalText from '../GlobalText';
import AppLoading from '../AppLoading';
import AppActionButton from '../AppActionButton';
import {useTheme} from '../../context/MainContext';
import {
  usePersonalityMatchingConsent,
  useSetPersonalityMatchingConsent,
} from '../../api/mutations/personality/useMatchingConsent';

const SOURCE_LABELS: Record<string, string> = {
  validated_questionnaire: 'پرسش‌نامه اعتبارسنجی‌شده',
  self_authored_profile_and_messages: 'تحلیل متنی اعتبارسنجی‌شده',
  combined_validated_sources: 'ترکیب اعتبارسنجی‌شدهٔ پرسش‌نامه و متن',
};

export default function PersonalityMatchingConsentCard() {
  const {theme} = useTheme();
  const query = usePersonalityMatchingConsent();
  const mutation = useSetPersonalityMatchingConsent();
  const enabled = query.data?.enabled === true;
  const eligibleSources = query.data?.eligibleSources ?? [];
  const [selectedSource, setSelectedSource] = useState<string | null>(null);

  useEffect(() => {
    const current = query.data?.source;
    setSelectedSource(
      current && eligibleSources.includes(current)
        ? current
        : eligibleSources[0] ?? null,
    );
  }, [query.data?.source, query.data?.eligibleSources]);

  const grant = () => {
    if (!selectedSource || !eligibleSources.includes(selectedSource)) {
      Alert.alert('منبع معتبر موجود نیست', 'تا زمانی که یک منبع شخصیت‌شناسی اعتبارسنجی سطح C را نگیرد، امکان استفاده در Matching وجود ندارد.');
      return;
    }
    Alert.alert(
      'استفاده از شخصیت‌شناسی در پیشنهادهای هوشمند',
      'فقط منبعی که در اینجا انتخاب می‌کنید، پس از اعتبارسنجی مستقل سطح C و با رضایت فعال هر دو نفر، می‌تواند در محاسبه سازگاری استفاده شود. برآورد متنی کالیبره‌نشده و پرسش‌نامه ناقص یا اعتبارسنجی‌نشده وارد Matching نمی‌شوند. اگر منبعی مجاز نباشد، موتور پیشنهاد همان موتور مشترک را با سایر معیارهای معتبر و وزن‌های متناسب‌شده اجرا می‌کند. این رضایت جدا از رضایت انجام پرسش‌نامه یا تحلیل متن است و هر زمان قابل لغو است.',
      [
        {text: 'فعلاً استفاده نشود', style: 'cancel'},
        {text: 'تأیید و فعال‌سازی', onPress: () => mutation.mutate({enabled: true, source: selectedSource})},
      ],
    );
  };

  const revoke = () => Alert.alert(
    'لغو رضایت شخصیت‌شناسی',
    'پس از لغو، داده شخصیت شما در پیشنهادهای جدید استفاده نمی‌شود. رضایت مربوط به انجام پرسش‌نامه یا تحلیل متن جداگانه باقی می‌ماند و سایر معیارهای معتبر بدون جریمه ادامه می‌یابند.',
    [
      {text: 'بازگشت', style: 'cancel'},
      {text: 'لغو رضایت', style: 'destructive', onPress: () => mutation.mutate(false)},
    ],
  );

  const activeAndEligible =
    enabled && !!query.data?.source && eligibleSources.includes(query.data.source);

  return (
    <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
      <GlobalText style={[styles.title, {color: theme.colors.text}]}>شخصیت‌شناسی در پیشنهادهای هوشمند</GlobalText>
      <GlobalText style={[styles.description, {color: theme.colors.text}]}>
        این رضایت فقط اجازه استفاده از یک منبعِ قبلاً اعتبارسنجی‌شده در Matching را می‌دهد؛ رضایت برای انجام پرسش‌نامه یا تحلیل متن جداگانه است. مدیر نیز نمی‌تواند به‌جای شما رضایت بدهد یا یک برآورد را معتبر اعلام کند.
      </GlobalText>
      {query.isLoading ? <AppLoading size="small" color={theme.colors.primary} /> : query.isError ? (
        <View>
          <GlobalText style={{color: theme.colors.text}}>وضعیت رضایت دریافت نشد؛ تا زمان تأیید وضعیت، شخصیت‌شناسی غیرفعال می‌ماند.</GlobalText>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => query.refetch()}>
            <GlobalText style={styles.buttonText}>تلاش دوباره</GlobalText>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {!enabled && eligibleSources.length > 0 ? (
            <View style={styles.sourceList}>
              <GlobalText style={[styles.sourceTitle, {color: theme.colors.text}]}>منبع واجد شرایط برای استفاده</GlobalText>
              {eligibleSources.map(source => {
                const selected = selectedSource === source;
                return (
                  <TouchableOpacity
                    key={source}
                    style={[styles.sourceOption, {borderColor: selected ? theme.colors.primary : theme.colors.border}]}
                    onPress={() => setSelectedSource(source)}>
                    <View style={[styles.radio, {borderColor: selected ? theme.colors.primary : theme.colors.border}]}>
                      {selected ? <View style={[styles.radioSelected, {backgroundColor: theme.colors.primary}]} /> : null}
                    </View>
                    <GlobalText style={[styles.sourceText, {color: theme.colors.text}]}>
                      {SOURCE_LABELS[source] ?? source}
                    </GlobalText>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}

          <GlobalText style={[styles.status, {color: theme.colors.text}]}>
            {activeAndEligible
              ? 'رضایت فعال است و منبع انتخاب‌شده در حال حاضر واجد شرایط Matching است.'
              : enabled
                ? 'رضایت ثبت‌شده است؛ اما منبع فعلی اکنون واجد شرایط نیست و در پیشنهادها استفاده نمی‌شود.'
                : eligibleSources.length > 0
                  ? 'یک منبع اعتبارسنجی‌شده موجود است؛ انتخاب آن و رضایت مستقل شما لازم است.'
                  : 'هنوز هیچ منبع شخصیت‌شناسی با اعتبارسنجی مستقل سطح C برای Matching واجد شرایط نیست. سایر معیارهای پیشنهاد بدون شخصیت‌شناسی فعال‌اند.'}
          </GlobalText>

          <AppActionButton
            style={[styles.actionButton, {backgroundColor: enabled ? theme.colors.border : theme.colors.primary}]}
            loading={mutation.isPending}
            disabled={!enabled && eligibleSources.length === 0}
            onPress={enabled ? revoke : grant}
            accessibilityLabel="تغییر رضایت Matching">
            <GlobalText style={styles.buttonText}>{enabled ? 'لغو رضایت Matching' : 'رضایت برای استفاده در Matching'}</GlobalText>
          </AppActionButton>
          {mutation.isError ? <GlobalText style={styles.error}>ذخیره وضعیت انجام نشد. دوباره تلاش کنید.</GlobalText> : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 14},
  title: {fontSize: 16, fontWeight: 'bold', marginBottom: 8},
  description: {fontSize: 13, lineHeight: 21, marginBottom: 12},
  status: {fontSize: 14, lineHeight: 21, marginBottom: 12},
  sourceList: {marginBottom: 10},
  sourceTitle: {fontSize: 13, fontWeight: '700', textAlign: 'right', marginBottom: 6},
  sourceOption: {flexDirection: 'row-reverse', alignItems: 'center', borderWidth: 1, borderRadius: 8, padding: 9, marginBottom: 6},
  radio: {width: 18, height: 18, borderWidth: 1, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginLeft: 9},
  radioSelected: {width: 10, height: 10, borderRadius: 5},
  sourceText: {fontSize: 13},
  actionButton: {padding: 12, borderRadius: 10, alignItems: 'center'},
  secondaryButton: {padding: 10, marginTop: 8, borderRadius: 8, alignItems: 'center'},
  buttonText: {color: '#fff', fontWeight: '600'},
  error: {color: '#b00020', marginTop: 8},
});
