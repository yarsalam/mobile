import React from 'react';
import {View, StyleSheet} from 'react-native';
import { useVerificationStatus } from '../../api/mutations/verification/useVerification';
import MainLayout from '../../theme/MainLayout';
import SectionWithLine from '../../components/SectionWithLine';
import GlobalText from '../../components/GlobalText';
import FaceVerification from '../../components/image/FaceVerification';


const VerificationScreen = () => {
  const {data: status, isError} = useVerificationStatus();

  return (
    <MainLayout>
      <SectionWithLine text="تأیید هویت" />
      <View style={styles.container}>
        {isError ? (
          <GlobalText style={styles.infoText}>
            دریافت وضعیت تأیید چهره ممکن نشد. اتصال را بررسی کنید و دوباره تلاش کنید.
          </GlobalText>
        ) : status?.verified ? (
          <GlobalText style={styles.successText}>
            ✅ حساب شما قبلاً تأیید شده است
            {status.badge && ` (${status.badge})`}
          </GlobalText>
        ) : (
          <>
            <GlobalText style={styles.infoText}>
              با رضایت شما، شباهت چهره سلفی با تصویر اصلیِ تأییدشده پروفایل بررسی می‌شود. این بررسی، مدرک هویت رسمی یا تشخیص زنده‌بودن نیست.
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
  },
});

export default VerificationScreen;
