import React, {useState} from 'react';
import {View, TouchableOpacity, StyleSheet} from 'react-native';
import GlobalText from '../GlobalText';
import {useQuickFeedback} from '../../api/mutations/aiFeedback/useFeedback';

interface Props {
  feature: string;
  context?: string;
  outputId: string;
  modelVersion: string;
}

const FeedbackWidget: React.FC<Props> = ({
  feature,
  context,
  outputId,
  modelVersion,
}) => {
  const {send} = useQuickFeedback();
  const [selectedScore, setSelectedScore] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  if (!outputId || !modelVersion) {
    return null;
  }

  const handleRate = async (score: number) => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setMessage('در حال ثبت بازخورد...');

    try {
      await send(feature, {score}, {
        outputId,
        modelVersion,
        context: {source: context, outputId, modelVersion},
      });

      setSelectedScore(score);
      setMessage('بازخورد شما با موفقیت ثبت شد. ممنون!');
    } catch {
      setMessage('ثبت بازخورد ناموفق بود. دوباره تلاش کنید.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <GlobalText style={styles.label}>آیا این مفید بود؟</GlobalText>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="مفید نبود"
          disabled={isSubmitting}
          onPress={() => handleRate(0)}
          style={[
            styles.btn,
            selectedScore === 0 && styles.selectedBtn,
            isSubmitting && styles.disabledBtn,
          ]}>
          <GlobalText style={styles.emoji}>👎</GlobalText>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="مفید بود"
          disabled={isSubmitting}
          onPress={() => handleRate(1)}
          style={[
            styles.btn,
            selectedScore === 1 && styles.selectedBtn,
            isSubmitting && styles.disabledBtn,
          ]}>
          <GlobalText style={styles.emoji}>👍</GlobalText>
        </TouchableOpacity>
      </View>

      {!!message && (
        <GlobalText
          accessibilityLiveRegion="polite"
          style={[
            styles.message,
            message.includes('ناموفق') && styles.errorMessage,
            message.includes('موفقیت') && styles.successMessage,
          ]}>
          {message}
        </GlobalText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
    paddingVertical: 8,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  label: {
    fontSize: 13,
    color: '#888',
    marginRight: 8,
  },
  btn: {
    padding: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedBtn: {
    backgroundColor: '#d9f3e2',
    borderColor: '#299b58',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  emoji: {
    fontSize: 22,
  },
  message: {
    fontSize: 12,
    marginTop: 6,
  },
  successMessage: {
    color: '#299b58',
  },
  errorMessage: {
    color: '#c62828',
  },
});

export default FeedbackWidget;
