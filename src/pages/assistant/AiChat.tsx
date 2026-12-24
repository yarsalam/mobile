import React, {useState, useCallback, useRef} from 'react';
import {
  View,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import MainLayout from '../../theme/MainLayout';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../../../types/rootStackParamList';
import GlobalText from '../../components/GlobalText';
import AppActionButton from '../../components/AppActionButton';
import AppLoading from '../../components/AppLoading';
import {
  useConversation,
  useSendMessage,
  useRetryAssistantMessage,
} from '../../api/mutations/assistant/aiAssistantHooks';

type Props = NativeStackScreenProps<RootStackParamList, 'AiChat'>;

const AiChat = ({route}: Props) => {
  const {convId} = route.params;
  const [inputText, setInputText] = useState('');
  const [generationUnavailable, setGenerationUnavailable] = useState(false);
  const flatListRef = useRef<FlatList<any>>(null);

  const {data: conversation, isLoading} = useConversation(convId);
  const {mutate: sendMessage, isPending: isSending} = useSendMessage();
  const {
    mutate: retryMessage,
    isPending: isRetrying,
  } = useRetryAssistantMessage();

  const messages = conversation?.messages || [];
  const lastMessage = messages.length ? messages[messages.length - 1] : null;
  const retryMessageId =
    lastMessage?.sender === 'user' ? Number(lastMessage.id) : null;

  const handleSend = useCallback(() => {
    const message = inputText.trim();
    if (!message || isSending) return;

    setGenerationUnavailable(false);
    sendMessage(
      {convId, message},
      {
        onSuccess: () => {
          setInputText('');
          setGenerationUnavailable(false);
        },
        onError: error => {
          const persistedError = error as Error & {
            code?: string | null;
            messagePersisted?: boolean;
            userMessageId?: number;
          };

          if (
            persistedError.code === 'ASSISTANT_GENERATION_UNAVAILABLE' &&
            persistedError.messagePersisted === true &&
            persistedError.userMessageId
          ) {
            setInputText('');
            setGenerationUnavailable(true);
          }
        },
      },
    );
  }, [inputText, convId, sendMessage, isSending]);

  const renderMessage = ({item}: any) => {
    const isUser = item.sender === 'user';
    const alignment = isUser ? 'flex-end' : 'flex-start';
    const bubbleColor = isUser ? '#dcf8c6' : '#fff';
    return (
      <View style={[styles.messageRow, {alignSelf: alignment}]}>
        <View style={[styles.bubble, {backgroundColor: bubbleColor}]}>
          <GlobalText style={styles.sender}>
            {isUser ? 'شما' : 'دستیار'}
          </GlobalText>
          <GlobalText>{item.content}</GlobalText>
        </View>
      </View>
    );
  };

  return (
    <MainLayout>
      <View style={styles.header}>
        <GlobalText style={styles.headerTitle}>دستیار هوشمند</GlobalText>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id.toString()}
        renderItem={renderMessage}
        contentContainerStyle={{padding: 12}}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({animated: true})
        }
        ListEmptyComponent={
          isLoading ? <AppLoading style={{padding: 24}} /> : undefined
        }
      />

      {generationUnavailable && (
        <View style={styles.retryContainer}>
          <GlobalText style={styles.retryHint}>
            هوش مصنوعی فعلاً در دسترس نیست. پیام شما ذخیره شده است؛
            لطفاً کمی بعد دوباره تلاش کنید.
          </GlobalText>
        </View>
      )}

      {retryMessageId !== null && (
        <View style={styles.retryContainer}>
          <GlobalText style={styles.retryHint}>
            پاسخ دستیار برای آخرین پیام تولید نشده است.
          </GlobalText>
          <AppActionButton
            onPress={() =>
              retryMessage(
                {convId, messageId: retryMessageId},
                {
                  onSuccess: () => setGenerationUnavailable(false),
                  onError: error => {
                    const retryError = error as Error & {
                      code?: string | null;
                    };
                    setGenerationUnavailable(
                      retryError.code === 'ASSISTANT_GENERATION_UNAVAILABLE',
                    );
                  },
                },
              )
            }
            style={styles.retryBtn}
            loading={isRetrying}
            disabled={isSending || isRetrying}
            accessibilityLabel="تلاش دوباره برای پاسخ دستیار"
            indicatorColor="#fff">
            <GlobalText style={{color: '#fff'}}>
              تلاش دوباره برای پاسخ دستیار
            </GlobalText>
          </AppActionButton>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}>
        <View style={styles.inputBar}>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="پیام خود را بنویسید..."
            style={styles.textInput}
            multiline
          />
          <AppActionButton
            onPress={handleSend}
            style={styles.sendBtn}
            loading={isSending}
            disabled={!inputText.trim()}
            accessibilityLabel="ارسال پیام"
            indicatorColor="#fff">
            <GlobalText style={{color: '#fff'}}>ارسال</GlobalText>
          </AppActionButton>
        </View>
      </KeyboardAvoidingView>
    </MainLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  messageRow: {
    maxWidth: '80%',
    marginVertical: 4,
  },
  bubble: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  sender: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  retryContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: '#eee',
    gap: 8,
  },
  retryHint: {
    textAlign: 'right',
    color: '#8a5a00',
    fontSize: 12,
  },
  retryBtn: {
    backgroundColor: '#6c63ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: 'flex-end',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 8,
    borderTopWidth: 1,
    borderColor: '#eee',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingTop: 8,
    fontSize: 16,
    textAlign: 'right',
    marginRight: 8,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: '#f9f9f9',
  },
  sendBtn: {
    backgroundColor: '#007bff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
});

export default AiChat;
