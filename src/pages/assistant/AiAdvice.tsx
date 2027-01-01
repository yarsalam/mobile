import React from 'react';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../../../types/rootStackParamList';
import AppActionButton from '../../components/AppActionButton';
import {useStartConversation} from '../../api/mutations/assistant/aiAssistantHooks';
import {ScrollView, View, StyleSheet} from 'react-native';
import MainLayout from '../../theme/MainLayout';
import AppLoading from '../../components/AppLoading';
import SectionWithLine from '../../components/SectionWithLine';
import GlobalText from '../../components/GlobalText';
import {useTheme} from '../../context/MainContext';
import {useAdvice, useSelfProfileAnalysis, useProfileCompletenessGuidance} from '../../api/mutations/assistant/aiAssistantHooks';
import FeedbackWidget from '../../components/user/FeedbackWidget';


const AiAdvice = () => {
  const {theme} = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const startConversation = useStartConversation();
  const selfProfileAnalysis = useSelfProfileAnalysis();
  const {data: completenessGuidance, isLoading: completenessLoading, isError: completenessError} = useProfileCompletenessGuidance();

  const handlePlanningConversation = () => {
    startConversation.mutate(
      {
        initialMessage:
          'می‌خواهم درباره برنامه‌ها و هدف‌هایم با تو صحبت کنم. کمکم کن آن‌ها را بشناسم و بر اساس اهمیت، فوریت و شرایط واقعی‌ام اولویت‌بندی کنم. اگر اطلاعات کافی نداری، با یک سؤال شروع کن.',
      },
      {
        onSuccess: conversation => {
          navigation.navigate('AiChat', {convId: conversation.id});
        },
      },
    );
  };
  const {data: advice, isLoading, isError} = useAdvice();

  if (isLoading)
    return <MainLayout><AppLoading size="large" style={{marginTop: 50}} /></MainLayout>;

  return (
    <MainLayout>
      <ScrollView contentContainerStyle={{padding: 16}}>
        {isError && (
          <View style={[styles.card, {backgroundColor: theme.colors.card}]}>
            <GlobalText style={styles.sectionTitle}>دریافت مشاوره ناموفق بود</GlobalText>
            <GlobalText>
              در حال حاضر امکان دریافت اطلاعات وجود ندارد. لطفاً اتصال اینترنت را بررسی و دوباره تلاش کنید.
            </GlobalText>
          </View>
        )}

        {advice && advice.generationStatus === 'unavailable' && (
          <View style={[styles.card, styles.statusCard, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
            <GlobalText style={styles.sectionTitle}>تولید مشاوره هوشمند موقتاً در دسترس نیست</GlobalText>
            <GlobalText>
              اطلاعات وضعیت و پیشنهادهای پایه نمایش داده می‌شوند؛ اما متن‌های شخصی‌سازی‌شده توسط مدل در این پاسخ تولید نشده‌اند.
            </GlobalText>
          </View>
        )}

        {advice && advice.generationStatus === 'personalized' && (
          <View style={[styles.card, styles.statusCard, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
            <GlobalText style={styles.sectionTitle}>مشاوره شخصی‌سازی‌شده آماده است</GlobalText>
            <GlobalText>
              متن راهنمایی‌ها با استفاده از اطلاعات معتبر و وضعیت فعلی شما تولید شده است.
            </GlobalText>
          </View>
        )}
        <SectionWithLine text="مشاوره هوشمند" />

        <View style={[styles.card, {backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border}]}>
          <GlobalText style={styles.sectionTitle}>راهنمای اختیاری تکمیل پروفایل</GlobalText>
          {completenessLoading ? (
            <AppLoading size="small" />
          ) : completenessError ? (
            <GlobalText>راهنمای تکمیل پروفایل فعلاً در دسترس نیست.</GlobalText>
          ) : completenessGuidance?.status === 'complete' ? (
            <GlobalText>بخش‌های اختیاری معرفی، علایق، ارزش‌ها و انتظارات از رابطه اطلاعات دارند.</GlobalText>
          ) : (
            completenessGuidance?.optionalSuggestions?.map((item: any) => (
              <View key={item.field} style={styles.step}>
                <GlobalText style={{fontWeight: 'bold'}}>{item.label}</GlobalText>
                <GlobalText>{item.suggestion}</GlobalText>
              </View>
            ))
          )}
          <GlobalText style={styles.stepImpact}>
            {completenessGuidance?.note ?? 'تکمیل این بخش‌ها اختیاری است؛ اطلاعات خصوصی یا حساس معیار تکمیل نیستند.'}
          </GlobalText>
        </View>

        <View style={[styles.card, {backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border}]}>
          <GlobalText style={styles.sectionTitle}>تحلیل پروفایل خودم</GlobalText>
          <GlobalText>
            با درخواست تحلیل، رضایت می‌دهید بخش‌های معرفی، علایق، ارزش‌ها و انتظارات پروفایل خودتان برای همین درخواست به سرویس هوش مصنوعی بیرونی ارسال شوند؛ پیام‌های خصوصی و اطلاعات حساس استفاده نمی‌شوند.
          </GlobalText>
          <AppActionButton
            onPress={() => selfProfileAnalysis.mutate()}
            loading={selfProfileAnalysis.isPending}
            disabled={selfProfileAnalysis.isPending}
            accessibilityLabel="تحلیل پروفایل خودم"
            style={{marginTop: 12, backgroundColor: theme.colors.primary}}
            indicatorColor="#fff">
            <GlobalText style={{color: '#fff'}}>تحلیل پروفایل من</GlobalText>
          </AppActionButton>
          {selfProfileAnalysis.isError && (
            <GlobalText style={{marginTop: 10, color: '#c62828'}}>تحلیل فعلاً در دسترس نیست؛ بعداً دوباره تلاش کنید.</GlobalText>
          )}
          {selfProfileAnalysis.data?.status === 'insufficient_data' && (
            <GlobalText style={{marginTop: 10}}>اطلاعات قابل استفاده کافی نیست. ابتدا بخش‌های معرفی، علایق یا ارزش‌های خودتان را تکمیل کنید.</GlobalText>
          )}
          {selfProfileAnalysis.data?.status === 'ready' && (
            <View style={{marginTop: 12}}>
              <GlobalText style={{fontWeight: 'bold'}}>خلاصه</GlobalText>
              <GlobalText>{selfProfileAnalysis.data.summary}</GlobalText>
              {selfProfileAnalysis.data.evidence?.map((item: any, index: number) => (
                <GlobalText key={`evidence-${index}`} style={{marginTop: 6}}>• {item.observation} ({item.source})</GlobalText>
              ))}
              {selfProfileAnalysis.data.suggestions?.map((item: any, index: number) => (
                <GlobalText key={`suggestion-${index}`} style={{marginTop: 6}}>پیشنهاد: {item.suggestion}</GlobalText>
              ))}
              {selfProfileAnalysis.data.limitations?.map((item: string, index: number) => (
                <GlobalText key={`limitation-${index}`} style={styles.stepImpact}>{item}</GlobalText>
              ))}
            </View>
          )}
        </View>

        <View style={[styles.card, {backgroundColor: theme.colors.card}]}>
          <GlobalText style={styles.sectionTitle}>
            درباره برنامه‌ها و هدف‌هایت صحبت کن
          </GlobalText>
          <GlobalText>
            برنامه‌هایت را مطرح کن؛ دستیار با سؤال‌های تکمیلی کمک می‌کند
            اولویت‌ها را مشخص کنی و برای قدم بعدی تصمیم بگیری.
          </GlobalText>
          <AppActionButton
            onPress={handlePlanningConversation}
            loading={startConversation.isPending}
            disabled={startConversation.isPending}
            accessibilityLabel="شروع گفتگوی مشاوره و اولویت‌بندی"
            style={{marginTop: 14, backgroundColor: theme.colors.primary}}
            indicatorColor="#fff">
            <GlobalText style={{color: '#fff'}}>
              شروع گفتگوی مشاوره
            </GlobalText>
          </AppActionButton>
          {startConversation.isError && (
            <GlobalText style={{marginTop: 10, color: '#c62828'}}>
              شروع گفتگو ناموفق بود. اتصال را بررسی و دوباره تلاش کن.
            </GlobalText>
          )}
        </View>
        {advice?.generationStatus === 'personalized' &&
          advice.outputId &&
          advice.modelVersion && (
            <FeedbackWidget
              feature="assistant"
              context="ai_advice"
              outputId={advice.outputId}
              modelVersion={advice.modelVersion}
            />
          )}
        {/* خلاصه */}
        <View style={[styles.card, {backgroundColor: theme.colors.card}]}>
          <GlobalText style={styles.sectionTitle}>خلاصه وضعیت</GlobalText>
          <GlobalText>فاز فعلی: {advice?.summary.currentPhase}</GlobalText>
          <GlobalText>فاز هدف: {advice?.summary.nextPhase}</GlobalText>
          <GlobalText>تعداد مشکلات: {advice?.summary.problemsCount}</GlobalText>
        </View>

        {/* مشکلات اصلی */}
        <View style={[styles.card, {backgroundColor: theme.colors.card}]}>
          <GlobalText style={styles.sectionTitle}>
              {advice?.generationStatus === 'personalized'
                ? 'مشکلات و تحلیل دستیار'
                : 'مشکلات شناسایی‌شده'}
            </GlobalText>
          {advice?.topProblems.map((p: any, i: number) => (
            <View key={i} style={styles.problemItem}>
              <GlobalText style={styles.problemDesc}>
                {p.description}
              </GlobalText>
              <GlobalText style={styles.problemImpact}>{p.impact}</GlobalText>
            </View>
          ))}
        </View>

        {/* راهنمایی بعدی */}
        {advice?.nextGuidance && (
          <View style={[styles.card, {backgroundColor: '#e6f7ff'}]}>
            <GlobalText style={styles.sectionTitle}>
              {advice?.generationStatus === 'personalized'
                ? 'راهنمایی شخصی‌سازی‌شده'
                : 'راهنمایی پایه'}
            </GlobalText>
            <GlobalText style={styles.guidanceMessage}>
              {advice.nextGuidance.message}
            </GlobalText>
            {advice.nextGuidance.action?.target && (
              <GlobalText style={styles.actionText}>
                اقدام: {advice.nextGuidance.action.target}
              </GlobalText>
            )}
          </View>
        )}

        {/* داده‌های شخصیت فقط با رضایت مستقل همان منبع در راهنمایی شخصی کاربر نمایش داده می‌شوند. */}
        {advice?.personalityGuidance?.enabled && (
          <View style={[styles.card, {backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border}]}>
            <GlobalText style={styles.sectionTitle}>شخصیت‌شناسی در راهنمایی دستیار</GlobalText>
            <GlobalText>
              منابع زیر با رضایت فعال شما برای شخصی‌سازی راهنمایی خودتان در نظر گرفته شده‌اند:
            </GlobalText>
            {advice.personalityGuidance.sources.map((source: any) => (
              <View key={source.source} style={styles.step}>
                <GlobalText style={{fontWeight: 'bold'}}>
                  {source.source === 'bfi-29-fa'
                    ? 'پرسش‌نامه BFI-29'
                    : 'تحلیل نوشته‌های خودتان (OCEAN)'}
                </GlobalText>
                {source.assessed && source.scores ? (
                  Object.entries(source.scores).map(([axis, score]) => (
                    <GlobalText key={axis}>
                      {({
                        openness: 'گشودگی به تجربه',
                        conscientiousness: 'وظیفه‌شناسی',
                        extraversion: 'برون‌گرایی',
                        agreeableness: 'توافق‌پذیری',
                        neuroticism: 'روان‌رنجورخویی',
                      } as Record<string, string>)[axis] ?? axis}: {Number(score).toFixed(2)} از {source.scale.maximum}
                    </GlobalText>
                  ))
                ) : (
                  <GlobalText>رضایت فعال است؛ برای اثرگذاری در راهنمایی، ارزیابی این منبع را تکمیل کنید.</GlobalText>
                )}
                <GlobalText style={styles.stepImpact}>
                  {source.source === 'bfi-29-fa'
                    ? 'نتیجه کمکی و اعتبارسنجی‌نشده است.'
                    : 'برآورد متنی کالیبره‌نشده است.'}
                </GlobalText>
              </View>
            ))}
            {advice.personalityGuidance.note ? (
              <GlobalText style={styles.stepImpact}>{advice.personalityGuidance.note}</GlobalText>
            ) : null}
            <GlobalText style={styles.stepImpact}>
              این نمایش فقط برای راهنمایی خود شماست و به‌تنهایی رضایت استفاده در Matching را فعال نمی‌کند.
            </GlobalText>
          </View>
        )}

        {/* برنامه رشد */}
        {advice?.optimizationPlan && (
          <View style={[styles.card, {backgroundColor: theme.colors.card}]}>
            <GlobalText style={styles.sectionTitle}>
              {advice?.generationStatus === 'personalized'
                ? 'برنامه رشد پیشنهادی دستیار'
                : 'گام‌های پیشنهادی پایه'}
            </GlobalText>
            <GlobalText>
              زمان تخمینی تا فاز بعدی:{' '}
              {advice.optimizationPlan.estimatedTimeToNextPhase}
            </GlobalText>
            {advice.optimizationPlan.steps.map((step: any, idx: number) => (
              <View key={idx} style={styles.step}>
                <GlobalText>
                  {step.order}. {step.action}
                </GlobalText>
                <GlobalText style={styles.stepImpact}>
                  {step.expectedImpact}
                </GlobalText>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </MainLayout>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusCard: {
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  problemItem: {
    marginBottom: 10,
  },
  problemDesc: {
    fontWeight: '600',
    fontSize: 15,
  },
  problemImpact: {
    color: '#2a76a8',
    marginTop: 4,
  },
  guidanceMessage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0a5',
  },
  actionText: {
    marginTop: 8,
    color: '#888',
  },
  step: {
    marginTop: 8,
  },
  stepImpact: {
    color: '#666',
    fontSize: 13,
  },
});

export default AiAdvice;
