import React from 'react';
import {ScrollView, StyleSheet, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import MainLayout from '../theme/MainLayout';
import SectionWithLine from '../components/SectionWithLine';
import GlobalText from '../components/GlobalText';
import {useTheme} from '../context/MainContext';
import Bfi29QuestionnaireCard from '../components/personality/Bfi29QuestionnaireCard';
import TextPersonalityAnalysisCard from '../components/personality/TextPersonalityAnalysisCard';
import PersonalityCombinedEstimateCard from '../components/personality/PersonalityCombinedEstimateCard';
import PersonalityMatchingConsentCard from '../components/personality/PersonalityMatchingConsentCard';

const PersonalityScreen: React.FC = () => {
  const navigation = useNavigation();
  const {theme} = useTheme();

  return (
    <MainLayout>
      <ScrollView
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.backRow}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            style={[styles.backButton, {borderColor: theme.colors.border}]}>
            <GlobalText style={{color: theme.colors.text}}>بازگشت</GlobalText>
          </TouchableOpacity>
        </View>
        <SectionWithLine text="شخصیت‌شناسی" />
        <GlobalText style={[styles.intro, {color: theme.colors.text}]}>
          پرسش‌نامه، تحلیل نوشته‌های خودتان، گزارش مقایسه‌ای و اجازه استفاده در پیشنهادهای هوشمند در یک بخش قرار دارند. هر رضایت مستقل است و هر زمان می‌توانید آن را لغو کنید.
        </GlobalText>
        <Bfi29QuestionnaireCard />
        <TextPersonalityAnalysisCard />
        <PersonalityCombinedEstimateCard />
        <PersonalityMatchingConsentCard />
      </ScrollView>
    </MainLayout>
  );
};

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: 32},
  backRow: {alignItems: 'flex-start', marginBottom: 8},
  backButton: {borderWidth: 1, borderRadius: 8, paddingVertical: 7, paddingHorizontal: 14},
  intro: {fontSize: 13, lineHeight: 22, textAlign: 'right', marginBottom: 14},
});

export default PersonalityScreen;
