import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  buildSuggestionReason,
  SuggestionReasonComponents,
} from '../../utils/suggestionReason';

interface SuggestionReasonModalProps {
  visible: boolean;
  nickname: string;
  components?: SuggestionReasonComponents | null;
  onClose: () => void;
}

const SuggestionReasonModal: React.FC<SuggestionReasonModalProps> = ({
  visible,
  nickname,
  components,
  onClose,
}) => {
  const reason = buildSuggestionReason(components);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityLabel="بستن توضیحات">
        <View
          style={styles.dialog}
          onStartShouldSetResponder={() => true}>
          <View style={styles.header}>
            <Text style={styles.icon}>✨</Text>
            <View style={styles.heading}>
              <Text style={styles.title}>چرا این پیشنهاد؟</Text>
              <Text style={styles.subtitle}>معیارهای نمایش {nickname}</Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="بستن"
              style={styles.closeButton}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            <Text style={styles.sectionTitle}>معیارهای استفاده‌شده</Text>
            {reason.criteria.length > 0 ? (
              reason.criteria.map(criterion => (
                <Text key={criterion} style={styles.criterion}>• {criterion}</Text>
              ))
            ) : (
              <Text style={styles.description}>
                {reason.detailsAvailable
                  ? 'برای این پیشنهاد معیار تکمیلی قابل نمایش ثبت نشده است.'
                  : 'جزئیات معیارهای امتیازدهی از پاسخ سرور دریافت نشد؛ بنابراین علت دقیق معرفی قابل تأیید نیست.'}
              </Text>
            )}

            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>شخصیت‌شناسی</Text>
            <Text style={styles.description}>{reason.personality}</Text>
            <Text style={styles.disclaimer}>
              این توضیح فقط بر اساس اطلاعات ارسالی سرویس است و به‌تنهایی تضمین‌کننده سازگاری دو نفر نیست.
            </Text>
          </ScrollView>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={styles.doneButton}>
            <Text style={styles.doneText}>متوجه شدم</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'center',
    padding: 22,
  },
  dialog: {
    maxHeight: '78%',
    borderRadius: 18,
    backgroundColor: '#18212b',
    borderWidth: 1,
    borderColor: '#536273',
    padding: 18,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#536273',
  },
  icon: {
    fontSize: 25,
    marginLeft: 10,
  },
  heading: {
    flex: 1,
    alignItems: 'flex-end',
  },
  title: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
  subtitle: {
    color: '#c4d0dc',
    fontSize: 12,
    marginTop: 4,
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: '#ffffff',
    fontSize: 27,
    lineHeight: 30,
  },
  body: {
    marginTop: 14,
  },
  bodyContent: {
    paddingBottom: 10,
  },
  sectionTitle: {
    color: '#9ed8ff',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 9,
  },
  criterion: {
    color: '#ffffff',
    fontSize: 13,
    lineHeight: 23,
    textAlign: 'right',
  },
  description: {
    color: '#e1e8ef',
    fontSize: 13,
    lineHeight: 23,
    textAlign: 'right',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#536273',
    marginVertical: 15,
  },
  disclaimer: {
    color: '#aebdca',
    fontSize: 11,
    lineHeight: 19,
    textAlign: 'right',
    marginTop: 12,
  },
  doneButton: {
    marginTop: 12,
    backgroundColor: '#2879a8',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default SuggestionReasonModal;
