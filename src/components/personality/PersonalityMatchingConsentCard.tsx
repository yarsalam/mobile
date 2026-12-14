import React from 'react';
import {ActivityIndicator, Alert, StyleSheet, TouchableOpacity, View} from 'react-native';
import GlobalText from '../GlobalText';
import {useTheme} from '../../context/MainContext';
import {
  usePersonalityMatchingConsent,
  useSetPersonalityMatchingConsent,
} from '../../api/mutations/personality/useMatchingConsent';

export default function PersonalityMatchingConsentCard() {
  const {theme} = useTheme();
  const query = usePersonalityMatchingConsent();
  const mutation = useSetPersonalityMatchingConsent();
  const enabled = query.data?.enabled === true;

  const grant = () => Alert.alert(
    'استفاده از شخصیت‌شناسی در پیشنهادهای هوشمند',
    'فقط نتیجهٔ پرسش‌نامهٔ معتبر و کامل شخصیت، و فقط زمانی که شما و فرد مقابل هر دو رضایت فعال داشته باشید، می‌تواند در محاسبهٔ سازگاری استفاده شود. برآورد متنی یا ناقص استفاده نمی‌شود. در صورت نداشتن رضایت یا ارزیابی معتبر، سایر معیارها بدون جریمه و با تنظیم مجدد وزن‌ها اعمال می‌شوند. می‌توانید هر زمان رضایت را لغو کنید.',
    [
      {text: 'فعلاً استفاده نشود؛ فقط سایر معیارها اعمال شوند', style: 'cancel'},
      {text: 'فعال باشد؛ از شخصیت‌شناسی من در مچینگ استفاده شود', onPress: () => mutation.mutate(true)},
    ],
  );

  const revoke = () => Alert.alert(
    'لغو رضایت شخصیت‌شناسی',
    'پس از لغو، شخصیت‌شناسی شما در پیشنهادهای جدید استفاده نمی‌شود. ارزیابی پرسش‌نامه حذف نمی‌شود و سایر معیارهای معتبر بدون جریمه ادامه می‌یابند.',
    [
      {text: 'بازگشت', style: 'cancel'},
      {text: 'لغو رضایت', style: 'destructive', onPress: () => mutation.mutate(false)},
    ],
  );

  return (
    <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
      <GlobalText style={[styles.title, {color: theme.colors.text}]}>شخصیت‌شناسی در پیشنهادهای هوشمند</GlobalText>
      <GlobalText style={[styles.description, {color: theme.colors.text}]}>
        استفاده از نتیجهٔ پرسش‌نامهٔ معتبر شخصیت در Matching اختیاری است. استفاده فقط با رضایت فعال و ارزیابی معتبر هر دو نفر انجام می‌شود؛ در غیر این صورت این معیار کنار گذاشته می‌شود و سایر معیارها متناسب تنظیم می‌شوند.
      </GlobalText>
      {query.isLoading ? <ActivityIndicator color={theme.colors.primary} /> : query.isError ? (
        <View>
          <GlobalText style={{color: theme.colors.text}}>وضعیت رضایت دریافت نشد؛ تا زمان تأیید وضعیت، شخصیت‌شناسی غیرفعال می‌ماند.</GlobalText>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => query.refetch()}>
            <GlobalText style={styles.buttonText}>تلاش دوباره</GlobalText>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <GlobalText style={[styles.status, {color: theme.colors.text}]}>{enabled ? (query.data?.matchingEligible ? 'رضایت فعال است و ارزیابی معتبر شما واجد شرایط استفاده در Matching است.' : 'رضایت فعال است؛ اما تا تکمیل و اعتبارسنجی پرسش‌نامه، در پیشنهادها استفاده نمی‌شود.') : 'وضعیت: فعلاً استفاده نمی‌شود'}</GlobalText>
          <TouchableOpacity
            style={[styles.actionButton, {backgroundColor: enabled ? theme.colors.border : theme.colors.primary}]}
            disabled={mutation.isPending}
            onPress={enabled ? revoke : grant}
          >
            {mutation.isPending ? <ActivityIndicator color="#fff" /> : (
              <GlobalText style={styles.buttonText}>{enabled ? 'لغو رضایت' : 'فعال‌کردن استفاده از شخصیت‌شناسی'}</GlobalText>
            )}
          </TouchableOpacity>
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
  status: {fontSize: 14, marginBottom: 12},
  actionButton: {padding: 12, borderRadius: 10, alignItems: 'center'},
  secondaryButton: {padding: 10, marginTop: 8, borderRadius: 8, alignItems: 'center'},
  buttonText: {color: '#fff', fontWeight: '600'},
  error: {color: '#b00020', marginTop: 8},
});
