import React, {useEffect, useState} from 'react';
import {StyleSheet, Linking} from 'react-native';
import CustomButton from '../../components/CustomButtonProps';
import GlobalText from '../../components/GlobalText';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../../types/rootStackParamList';
import {getRegisterPhone} from '../../lib/useRegisterStorage';
import AuthLayout from '../../components/user/AuthLayout';
import {useToast} from '../../context/ToastContext';
import {useSaveWhatsAppMutation} from '../../api/auth/mutations/useSaveWhatsAppMutation';
import {useVerifyWhatsAppMutation} from '../../api/auth/mutations/useVerifyWhatsAppMutation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useCompleteVerification} from '../../api/auth/mutations/useCompleteWhatsappVerification';

type Props = NativeStackScreenProps<RootStackParamList, 'WhatsAppActivation'>;

const WhatsAppActivation: React.FC<Props> = ({navigation}) => {
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const {showToast} = useToast();
  const saveWhatsApp = useSaveWhatsAppMutation();
  const verifyWhatsApp = useVerifyWhatsAppMutation();
  const completeVerification = useCompleteVerification();

  useEffect(() => {
    const loadPhoneNumber = async () => {
      const phone = await getRegisterPhone();
      setPhoneNumber(phone);
    };
    loadPhoneNumber();
  }, []);

  // Save the OTP first, then open WhatsApp.
  const sendWhatsAppMessage = async () => {
    if (!phoneNumber) {
      showToast('شماره تلفن پیدا نشد', 'error');
      return;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    try {
      await saveWhatsApp.mutateAsync({phone: phoneNumber, otp});

      const receiver = '989303934386';
      const msg = `کد تایید شما: ${otp}`;
      const link = `https://wa.me/${receiver}?text=${encodeURIComponent(msg)}`;

      await Linking.openURL(link);
      setWhatsappOpened(true);
    } catch (err) {
      console.error('WhatsApp launch/save failed');
      showToast('باز کردن واتساپ یا آماده‌سازی پیام ناموفق بود', 'error');
    }
  };

  // Returning to this screen and pressing Continue records the user's
  // confirmation that they attempted to send the prepared WhatsApp message.
  const onContinue = async () => {
    if (!phoneNumber) {
      showToast('شماره تلفن پیدا نشد', 'error');
      return;
    }

    if (!whatsappOpened) {
      showToast('ابتدا پیام واتساپ را باز کنید', 'error');
      return;
    }

    let deliveryVerified = false;

    try {
      const verifyRes = await verifyWhatsApp.mutateAsync(phoneNumber);
      deliveryVerified = verifyRes?.verified === true;
    } catch {
      // The backend still checks delivery independently. If that check
      // is unavailable or false, the user's send-attempt confirmation
      // is sent separately.
      deliveryVerified = false;
    }

    try {
      const completeRes = await completeVerification.mutateAsync({
        phone: phoneNumber,
        deliveryAttempted: !deliveryVerified,
      });

      await AsyncStorage.setItem('temp_auth_token', completeRes.token);

      showToast(
        deliveryVerified
          ? 'شماره تأیید شد؛ پروفایلت را کامل کن'
          : 'تلاش ارسال ثبت شد؛ پروفایلت را کامل کن',
        'success',
      );
      navigation.navigate('multiStepProfile');
    } catch (err: any) {
      showToast(err?.message || 'آماده‌سازی ثبت‌نام ناموفق بود', 'error');
    }
  };


  return (
    <AuthLayout cardTitle="فعالسازی واتساپ">
      <GlobalText style={styles.subText}>
        پیام را در واتساپ باز کنید، دکمه ارسال را بزنید و پس از بازگشت به این صفحه «ادامه» را انتخاب کنید.
      </GlobalText>

      <CustomButton
        label="ارسال پیام واتساپ"
        onPress={sendWhatsAppMessage}
        gradient={true}
        loading={saveWhatsApp.isPending}
      />

      <CustomButton
        label="ادامه"
        onPress={onContinue}
        gradient={true}
        style={{marginTop: 20}}
        loading={verifyWhatsApp.isPending || completeVerification.isPending}
      />
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  subText: {textAlign: 'center', marginBottom: 10, color: '#fff'},
});

export default WhatsAppActivation;
