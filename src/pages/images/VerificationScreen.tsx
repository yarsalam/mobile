import React from 'react';
import {View, StyleSheet} from 'react-native';
import {useVerificationStatus} from '../../api/mutations/verification/useVerification';
import MainLayout from '../../theme/MainLayout';
import SectionWithLine from '../../components/SectionWithLine';
import GlobalText from '../../components/GlobalText';
import FaceVerification from '../../components/image/FaceVerification';

const VerificationScreen = () => {
  const {data: status, isError, isLoading} = useVerificationStatus();

  return (
    <MainLayout>
      <SectionWithLine text="مقایسه شباهت چهره" />
      <View style={styles.container}>
        {isLoading ? (
          <GlobalText style={styles.infoText}>
            در حال دریافت وضعیت...
          </GlobalText>
        ) : isError ? (
          <GlobalText style={styles.infoText}>
            دریافت وضعیت مقایسه چهره ممکن نشد. لطفاً اتصال خود را بررسی و
            دوباره تلاش کنید.
          </GlobalText>
        ) : status?.verified ? (
          <GlobalText style={styles.successText}>
            ✅ مقایسه شباهت چهره با موفقیت انجام شده است
            {status.badge ? ` (${status.badge})` : ''}
          </GlobalText>
        ) : (
          <>
            <GlobalText style={styles.infoText}>
              در این فرایند، شباهت عکس سلفی شما با عکس اصلی تأییدشده پروفایل
              بررسی می‌شود. این بررسی به معنی اثبات هویت یا زنده‌بودن فرد نیست.
            </GlobalText>
            <FaceVerification />
          </>
        )}
      </View>
    </MainLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#555',
  },
  successText: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default VerificationScreen;
