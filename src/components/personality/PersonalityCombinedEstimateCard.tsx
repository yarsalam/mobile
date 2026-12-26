import React from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import GlobalText from '../GlobalText';
import AppLoading from '../AppLoading';
import AppActionButton from '../AppActionButton';
import {useTheme} from '../../context/MainContext';
import {
  useBuildCombinedPersonalityEstimate,
  useCombinedPersonalityEstimate,
  type CombinedOceanAxis,
} from '../../api/mutations/personality/useCombinedPersonalityEstimate';

const AXES: Array<[CombinedOceanAxis, string]> = [
  ['openness', 'گشودگی به تجربه'],
  ['conscientiousness', 'وظیفه‌شناسی'],
  ['extraversion', 'برون‌گرایی'],
  ['agreeableness', 'توافق‌پذیری'],
  ['neuroticism', 'روان‌رنجورخویی'],
];

const SOURCE_LABELS: Record<string, string> = {
  'bfi-29-fa': 'پرسش‌نامه BFI-29',
  self_authored_profile_and_messages: 'تحلیل متن خوداظهاری',
};

export default function PersonalityCombinedEstimateCard() {
  const {theme} = useTheme();
  const query = useCombinedPersonalityEstimate();
  const buildMutation = useBuildCombinedPersonalityEstimate();
  const assessment = query.data?.assessment ?? null;

  return (
    <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
      <GlobalText style={[styles.title, {color: theme.colors.text}]}>
        گزارش مقایسه‌ای منابع شخصیت‌شناسی
      </GlobalText>
      <GlobalText style={[styles.description, {color: theme.colors.text}]}>
        این گزارش شواهد پرسش‌نامه و تحلیل متن را با حفظ منشأ هرکدام کنار هم قرار می‌دهد. چون مقیاس‌ها و کالیبراسیون آن‌ها یکسان نیست، از میانگین‌گیری یا ساخت نمره مرکب خودداری می‌شود.
      </GlobalText>

      {query.isLoading ? (
        <AppLoading size="small" color={theme.colors.primary} />
      ) : query.isError ? (
        <View>
          <GlobalText style={{color: theme.colors.text}}>
            وضعیت گزارش دریافت نشد؛ برای بررسی دوباره تلاش کنید.
          </GlobalText>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => query.refetch()}>
            <GlobalText style={styles.buttonText}>تلاش دوباره</GlobalText>
          </TouchableOpacity>
        </View>
      ) : assessment ? (
        <View>
          <GlobalText style={[styles.meta, {color: theme.colors.text}]}>
            آخرین گزارش: {assessment.assessedAt.slice(0, 10)} · {Object.keys(assessment.sourceAssessments).length} منبع دارای رضایت فعال
          </GlobalText>
          {AXES.map(([axis, label]) => {
            const observations = assessment.dimensions[axis]?.observations ?? [];
            return (
              <View key={axis} style={[styles.axis, {borderBottomColor: theme.colors.border}]}>
                <GlobalText style={[styles.axisTitle, {color: theme.colors.text}]}>{label}</GlobalText>
                {observations.length ? observations.map((observation, index) => (
                  <GlobalText key={index} style={[styles.observation, {color: theme.colors.text}]}>
                    {SOURCE_LABELS[observation.source] ?? observation.source}: {observation.score.toFixed(2)} در مقیاس {observation.scale.minimum} تا {observation.scale.maximum}
                    {observation.confidence !== undefined
                      ? ' · اطمینان مدل ' + Math.round(observation.confidence * 100) + '٪ (کالیبره‌نشده)'
                      : ''}
                  </GlobalText>
                )) : (
                  <GlobalText style={[styles.meta, {color: theme.colors.text}]}>
                    برای این بُعد مشاهده‌ای در منابع فعلی وجود ندارد.
                  </GlobalText>
                )}
              </View>
            );
          })}
          {assessment.limitations.map((limitation, index) => (
            <GlobalText key={index} style={[styles.limitation, {color: theme.colors.text}]}>
              • {limitation}
            </GlobalText>
          ))}
        </View>
      ) : (
        <GlobalText style={[styles.meta, {color: theme.colors.text}]}>
          هنوز گزارش مقایسه‌ای ذخیره نشده است. برای ساخت آن باید دست‌کم یک ارزیابی متعلق به دوره رضایت فعال داشته باشید.
        </GlobalText>
      )}

      <AppActionButton
        style={[styles.primaryButton, {backgroundColor: theme.colors.primary}]}
        loading={buildMutation.isPending}
        disabled={query.isLoading}
        onPress={() => buildMutation.mutate()}
        accessibilityLabel="ساخت یا به‌روزرسانی گزارش مقایسه‌ای">
        <GlobalText style={styles.buttonText}>ساخت یا به‌روزرسانی گزارش مقایسه‌ای</GlobalText>
      </AppActionButton>
      {buildMutation.isError ? (
        <GlobalText style={styles.error}>
          گزارش ساخته نشد؛ ابتدا وضعیت رضایت و ارزیابی منابع را بررسی کنید.
        </GlobalText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 16},
  title: {fontSize: 16, fontWeight: 'bold', textAlign: 'right', marginBottom: 8},
  description: {fontSize: 12, lineHeight: 21, textAlign: 'right', marginBottom: 10},
  meta: {fontSize: 11, lineHeight: 18, textAlign: 'right'},
  axis: {paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth},
  axisTitle: {fontSize: 13, fontWeight: '700', textAlign: 'right', marginBottom: 4},
  observation: {fontSize: 12, lineHeight: 20, textAlign: 'right', marginTop: 3},
  limitation: {fontSize: 11, lineHeight: 18, textAlign: 'right', marginTop: 5},
  primaryButton: {minHeight: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center', padding: 10, marginTop: 12},
  secondaryButton: {minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center', padding: 10, marginTop: 8, backgroundColor: '#64748b'},
  buttonText: {color: '#fff', fontWeight: '700', textAlign: 'center'},
  error: {color: '#dc2626', textAlign: 'right', marginTop: 8},
});
