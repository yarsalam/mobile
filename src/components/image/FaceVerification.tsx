import React, {useState} from 'react';
import {View, TouchableOpacity, StyleSheet, Modal} from 'react-native';
import {launchCamera} from 'react-native-image-picker';
import GlobalText from '../GlobalText';
import {useRequestVerification} from '../../api/mutations/verification/useVerification';
import {useTheme} from '../../context/MainContext';
import AppActionButton from '../AppActionButton';

const FaceVerification = () => {
  const {mutate, isPending} = useRequestVerification();
  const [modalVisible, setModalVisible] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const {theme} = useTheme();
  const styles = getStyles(theme);

  const closeModal = () => {
    setModalVisible(false);
    setConsentAccepted(false);
  };

  const handleOpenCamera = () => {
    if (!consentAccepted || isPending) {
      return;
    }

    closeModal();

    launchCamera(
      {
        mediaType: 'photo',
        includeBase64: false,
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.8,
      },
      response => {
        if (response.didCancel || response.errorCode) {
          return;
        }

        const asset = response.assets?.[0];
        if (asset?.uri) {
          mutate({
            selfieFile: {
              uri: asset.uri,
              type: asset.type || 'image/jpeg',
              name: asset.fileName || 'selfie.jpg',
            },
            consent: true,
          });
        }
      },
    );
  };

  return (
    <>
      <AppActionButton
        style={styles.button}
        onPress={() => setModalVisible(true)}
        loading={isPending}
        accessibilityLabel="مقایسه شباهت چهره"
        indicatorColor="#fff">
        <GlobalText style={styles.buttonText}>مقایسه چهره</GlobalText>
      </AppActionButton>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContainer,
              {backgroundColor: theme.colors.card},
            ]}>
            <GlobalText style={styles.modalTitle}>
              مقایسه شباهت چهره
            </GlobalText>

            <GlobalText style={styles.modalMessage}>
              یک عکس سلفی از چهره خود می‌گیرید تا شباهت آن با عکس اصلی
              تأییدشده پروفایل شما بررسی شود. این فرایند صرفاً مقایسه شباهت
              چهره است و هویت واقعی یا زنده‌بودن فرد را اثبات نمی‌کند.
            </GlobalText>

            <TouchableOpacity
              style={styles.consentRow}
              onPress={() => setConsentAccepted(value => !value)}
              accessibilityRole="checkbox"
              accessibilityState={{checked: consentAccepted}}>
              <View
                style={[
                  styles.consentBox,
                  consentAccepted && styles.consentBoxChecked,
                ]}>
                {consentAccepted ? (
                  <GlobalText style={styles.checkMark}>✓</GlobalText>
                ) : null}
              </View>
              <GlobalText style={styles.consentText}>
                رضایت می‌دهم عکس سلفی من برای مقایسه شباهت با عکس اصلی
                تأییدشده پروفایلم پردازش شود.
              </GlobalText>
            </TouchableOpacity>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={closeModal}>
                <GlobalText style={styles.cancelText}>انصراف</GlobalText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.confirmButton,
                  (!consentAccepted || isPending) &&
                    styles.confirmButtonDisabled,
                ]}
                disabled={!consentAccepted || isPending}
                onPress={handleOpenCamera}>
                <GlobalText style={styles.confirmText}>
                  باز کردن دوربین
                </GlobalText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const getStyles = (theme: any) =>
  StyleSheet.create({
    button: {
      backgroundColor: '#4CAF50',
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 10,
      alignItems: 'center',
      marginVertical: 10,
    },
    buttonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContainer: {
      width: '85%',
      borderRadius: 5,
      padding: 20,
      alignItems: 'center',
      backgroundColor: theme.colors.background,
      borderColor: theme.colors.border,
      borderWidth: 0.7,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 12,
      textAlign: 'center',
    },
    modalMessage: {
      fontSize: 15,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: 16,
      color: '#555',
    },
    consentRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 18,
      gap: 10,
    },
    consentBox: {
      width: 22,
      height: 22,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      borderRadius: 4,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    consentBoxChecked: {
      backgroundColor: '#4CAF50',
      borderColor: '#4CAF50',
    },
    checkMark: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 16,
    },
    consentText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 20,
      color: theme.colors.text,
      textAlign: 'right',
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
      gap: 10,
    },
    modalButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: '#ccc',
    },
    confirmButton: {
      backgroundColor: '#4CAF50',
    },
    confirmButtonDisabled: {
      opacity: 0.45,
    },
    cancelText: {
      color: '#333',
      fontWeight: 'bold',
    },
    confirmText: {
      color: '#fff',
      fontWeight: 'bold',
    },
  });

export default FaceVerification;
