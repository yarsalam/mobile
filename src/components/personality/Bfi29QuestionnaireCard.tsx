import React, {useEffect, useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import GlobalText from '../GlobalText';
import AppLoading from '../AppLoading';
import AppActionButton from '../AppActionButton';
import {useTheme} from '../../context/MainContext';
import {
  useBfi29Questionnaire,
  useSetBfi29QuestionnaireConsent,
  useSubmitBfi29Questionnaire,
} from '../../api/mutations/personality/useBfi29Questionnaire';

const SCALE = [1, 2, 3, 4, 5] as const;

export default function Bfi29QuestionnaireCard() {
  const {theme} = useTheme();
  const query = useBfi29Questionnaire();
  const consentMutation = useSetBfi29QuestionnaireConsent();
  const submitMutation = useSubmitBfi29Questionnaire();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showForm, setShowForm] = useState(false);

  const data = query.data;
  const enabled = data?.enabled === true;
  const assessment = data?.assessment ?? null;
  const items = data?.instrument.items ?? [];

  useEffect(() => {
    if (!enabled) {
      setAnswers({});
      setShowForm(false);
      return;
    }
    if (assessment?.answers) {
      setAnswers(
        Object.fromEntries(
          Object.entries(assessment.answers).map(([id, value]) => [Number(id), value]),
        ),
      );
    }
  }, [enabled, assessment?.assessedAt]);

  const grantConsent = () => {
    Alert.alert(
      'رضایت مستقل برای پرسش‌نامه BFI-29',
      'با تأیید شما، پاسخ‌های انتخابی ۲۹ گویه ثبت و برای محاسبه پنج عامل استفاده می‌شوند. پاسخ‌ها و نتیجه در نمایه خصوصی خودتان ذخیره می‌شوند. متن ثابت گویه‌ها به‌عنوان نوشته شما تحلیل نمی‌شود؛ استفاده از نوشته‌های خودتان در پیام‌ها، پروفایل، تیکت‌ها یا پیام‌های شما به دستیار فقط با رضایت مستقل تحلیل متن و انتخاب همان منبع ممکن است. فهرست ۲۹ گویه مطابق نسخه فارسی مطالعه مینائی و حسنی (۱۴۰۱) تنظیم شده است؛ با این حال نتیجه فعلاً فقط برای آگاهی کمکی خود شماست و تا اعتبارسنجی مستقل در جمعیت هدف یارسلام، در Matching یا رتبه‌بندی استفاده نمی‌شود. این رضایت از رضایت تحلیل متن و رضایت استفاده در Matching مستقل است و هر زمان می‌توانید آن را لغو کنید.',
      [
        {text: 'انصراف', style: 'cancel'},
        {text: 'می‌پذیرم', onPress: () => consentMutation.mutate(true)},
      ],
    );
  };

  const revokeConsent = () => {
    Alert.alert(
      'لغو رضایت پرسش‌نامه',
      'پس از لغو، ارزیابی قبلی دیگر در نمایه فعال شما نمایش داده نمی‌شود و برای استفاده در Matching نیز مجاز نیست.',
      [
        {text: 'بازگشت', style: 'cancel'},
        {
          text: 'لغو رضایت',
          style: 'destructive',
          onPress: () => {
            consentMutation.mutate(false);
            setAnswers({});
            setShowForm(false);
          },
        },
      ],
    );
  };

  const submit = () => {
    if (items.length !== 29 || Object.keys(answers).length !== 29) {
      Alert.alert('پاسخ‌ها کامل نیست', 'برای ثبت نتیجه باید به همه ۲۹ گویه پاسخ دهید.');
      return;
    }
    submitMutation.mutate(answers, {
      onSuccess: () => setShowForm(false),
      onError: (error: any) =>
        Alert.alert('ثبت پرسش‌نامه انجام نشد', error?.message || 'لطفاً دوباره تلاش کنید.'),
    });
  };

  return (
    <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
      <GlobalText style={[styles.title, {color: theme.colors.text}]}>
        پرسش‌نامه پنج عامل شخصیت (BFI-29 فارسی)
      </GlobalText>
      <GlobalText style={[styles.description, {color: theme.colors.text}]}>
        این پرسش‌نامه روش مستقلی از تحلیل متن است. رضایت آن جداگانه ثبت و قابل لغو است. نسخه گویه‌ها مطابق منبع پژوهشی مشخص است؛ نتیجه تا اعتبارسنجی مستقل در جمعیت هدف یارسلام فقط کمکی است و وارد Matching نمی‌شود.
      </GlobalText>

      {query.isLoading ? (
        <AppLoading size="small" color={theme.colors.primary} />
      ) : query.isError || !data ? (
        <View>
          <GlobalText style={{color: theme.colors.text}}>
            اطلاعات پرسش‌نامه دریافت نشد؛ تا زمان تأیید وضعیت، امکان ثبت پاسخ وجود ندارد.
          </GlobalText>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => query.refetch()}>
            <GlobalText style={styles.buttonText}>تلاش دوباره</GlobalText>
          </TouchableOpacity>
        </View>
      ) : !enabled ? (
        <AppActionButton
          style={[styles.primaryButton, {backgroundColor: theme.colors.primary}]}
          loading={consentMutation.isPending}
          onPress={grantConsent}
          accessibilityLabel="اعلام رضایت پرسش‌نامه">
          <GlobalText style={styles.buttonText}>مطالعه توضیحات و اعلام رضایت</GlobalText>
        </AppActionButton>
      ) : (
        <>
          <View style={styles.consentRow}>
            <GlobalText style={[styles.status, {color: theme.colors.text}]}>رضایت پرسش‌نامه فعال است</GlobalText>
            <TouchableOpacity disabled={consentMutation.isPending} onPress={revokeConsent}>
              <GlobalText style={styles.withdraw}>لغو رضایت</GlobalText>
            </TouchableOpacity>
          </View>

          {assessment && !showForm ? (
            <View style={styles.results}>
              <GlobalText style={[styles.resultTitle, {color: theme.colors.text}]}>
                نتیجه کمکی · {
                  typeof assessment.assessedAt === 'string' &&
                  !Number.isNaN(Date.parse(assessment.assessedAt))
                    ? assessment.assessedAt.slice(0, 10)
                    : 'تاریخ نامشخص'
                }
              </GlobalText>
              {assessment.scores && typeof assessment.scores === 'object'
                ? Object.entries(assessment.scores)
                    .filter((entry): entry is [string, number] =>
                      typeof entry[1] === 'number' && Number.isFinite(entry[1]),
                    )
                    .map(([factor, score]) => (
                      <View key={factor} style={styles.scoreRow}>
                        <GlobalText style={[styles.scoreLabel, {color: theme.colors.text}]}>
                          {data.instrument.factorLabels[factor as keyof typeof data.instrument.factorLabels] ?? factor}
                        </GlobalText>
                        <GlobalText style={[styles.scoreValue, {color: theme.colors.text}]}>
                          {score.toFixed(2)} از ۵
                        </GlobalText>
                      </View>
                    ))
                : null}
              <GlobalText style={[styles.note, {color: theme.colors.text}]}>
                این نمره‌ها کالیبره نشده‌اند و در Matching استفاده نمی‌شوند.
              </GlobalText>
            </View>
          ) : null}

          {!showForm ? (
            <TouchableOpacity
              style={[styles.primaryButton, {backgroundColor: theme.colors.primary}]}
              onPress={() => setShowForm(true)}>
              <GlobalText style={styles.buttonText}>
                {assessment ? 'تکمیل دوباره یا ویرایش پاسخ‌ها' : 'شروع پرسش‌نامه ۲۹ گویه‌ای'}
              </GlobalText>
            </TouchableOpacity>
          ) : (
            <View style={styles.form}>
              <GlobalText style={[styles.scaleLegend, {color: theme.colors.text}]}>
                ۱ کاملاً مخالفم · ۲ مخالفم · ۳ نظری ندارم · ۴ موافقم · ۵ کاملاً موافقم
              </GlobalText>
              <ScrollView style={styles.questionList} nestedScrollEnabled>
                {items.map((item, index) => (
                  <View key={item.id} style={[styles.question, {borderBottomColor: theme.colors.border}]}>
                    <GlobalText style={[styles.questionText, {color: theme.colors.text}]}>
                      {index + 1}. {item.text}
                    </GlobalText>
                    <View style={styles.scaleRow}>
                      {SCALE.map(value => {
                        const selected = answers[item.id] === value;
                        return (
                          <TouchableOpacity
                            key={value}
                            accessibilityRole="radio"
                            accessibilityState={{selected}}
                            accessibilityLabel={`گویه ${item.id}، پاسخ ${value}`}
                            onPress={() => setAnswers(current => ({...current, [item.id]: value}))}
                            style={[
                              styles.scaleButton,
                              {
                                borderColor: selected ? theme.colors.primary : theme.colors.border,
                                backgroundColor: selected ? theme.colors.primary : 'transparent',
                              },
                            ]}>
                            <GlobalText style={{color: selected ? '#fff' : theme.colors.text, fontWeight: '700'}}>
                              {value}
                            </GlobalText>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </ScrollView>
              <GlobalText style={[styles.note, {color: theme.colors.text}]}>
                پاسخ داده‌شده: {Object.keys(answers).length} از ۲۹
              </GlobalText>
              <AppActionButton
                style={[styles.primaryButton, {backgroundColor: theme.colors.primary}]}
                loading={submitMutation.isPending}
                onPress={submit}
                accessibilityLabel="ثبت پاسخ‌ها و محاسبه نتیجه">
                <GlobalText style={styles.buttonText}>ثبت پاسخ‌ها و محاسبه نتیجه</GlobalText>
              </AppActionButton>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowForm(false)}>
                <GlobalText style={[styles.cancelText, {color: theme.colors.text}]}>بازگشت بدون ثبت</GlobalText>
              </TouchableOpacity>
            </View>
          )}

          <GlobalText style={[styles.note, {color: theme.colors.text}]}>
            {data.instrument.itemSetNote}
          </GlobalText>
        </>
      )}

      {consentMutation.isError || submitMutation.isError ? (
        <GlobalText style={styles.error}>عملیات انجام نشد. وضعیت را دوباره بررسی کنید.</GlobalText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 16},
  title: {fontSize: 17, fontWeight: 'bold', textAlign: 'right', marginBottom: 8},
  description: {fontSize: 13, lineHeight: 22, textAlign: 'right', marginBottom: 12},
  primaryButton: {minHeight: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 10, marginTop: 8},
  secondaryButton: {minHeight: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, marginTop: 10, backgroundColor: '#64748b'},
  buttonText: {color: '#fff', fontWeight: 'bold', textAlign: 'center'},
  consentRow: {flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8},
  status: {fontSize: 13, fontWeight: '600'},
  withdraw: {color: '#dc2626', fontWeight: '600'},
  results: {marginBottom: 10},
  resultTitle: {fontWeight: 'bold', textAlign: 'right', marginBottom: 8},
  scoreRow: {flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 5},
  scoreLabel: {fontSize: 13},
  scoreValue: {fontSize: 13, fontWeight: '700'},
  note: {fontSize: 11, lineHeight: 18, textAlign: 'right', marginTop: 8},
  form: {marginTop: 8},
  scaleLegend: {fontSize: 11, lineHeight: 18, textAlign: 'center', marginBottom: 8},
  questionList: {maxHeight: 560},
  question: {paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth},
  questionText: {fontSize: 13, lineHeight: 21, textAlign: 'right', marginBottom: 8},
  scaleRow: {flexDirection: 'row', justifyContent: 'space-between'},
  scaleButton: {width: 42, height: 36, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center'},
  cancelButton: {alignItems: 'center', padding: 10},
  cancelText: {fontSize: 13},
  error: {color: '#dc2626', textAlign: 'right', marginTop: 10},
});
