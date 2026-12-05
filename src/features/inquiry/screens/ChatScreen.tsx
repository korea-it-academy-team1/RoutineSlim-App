import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/common/BackHeader';
import { colors, spacing, typography } from '@/theme';

import type { ChatBubble } from '../hooks/useChat';

/** 챗봇 이름. 서버 ChatbotServiceImpl 의 안내문 이름과 같게 둔다 */
const BOT_NAME = '구름이';

const SAMPLE_QUESTIONS = [
  '구독은 어떻게 추가해요?',
  '결제 알림은 어떻게 설정해요?',
  '구독 정리 기능은 어떻게 쓰나요?',
];

type ChatScreenProps = {
  messages: ChatBubble[];
  loadingHistory: boolean;
  sending: boolean;
  error: string | null;
  onSend: (question: string) => Promise<void>;
  onRetryHistory: () => void;
  onBack: () => void;
};

export function ChatScreen({
  messages,
  loadingHistory,
  sending,
  error,
  onSend,
  onRetryHistory,
  onBack,
}: ChatScreenProps) {
  const [inputText, setInputText] = useState('');
  const listRef = useRef<FlatList<ChatBubble>>(null);

  const handleSubmit = async (text = inputText) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    if (text === inputText) {
      setInputText('');
    }
    await onSend(trimmed);
  };

  const scrollToBottom = () => {
    if (messages.length > 0) {
      listRef.current?.scrollToEnd({ animated: true });
    }
  };

  const renderEmpty = () => {
    if (loadingHistory) {
      return (
        <View style={styles.centerBox}>
          <ActivityIndicator color={colors.primary} />
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>{BOT_NAME}에게 물어보세요</Text>
        <Text style={styles.emptyDescription}>
          구독 등록, 결제일 알림, 정리 기능 등 앱 이용 방법을 안내해 드려요.
        </Text>
        <View style={styles.sampleList}>
          {SAMPLE_QUESTIONS.map((question) => (
            <Pressable
              key={question}
              accessibilityRole="button"
              disabled={sending}
              onPress={() => void handleSubmit(question)}
              style={({ pressed }) => [styles.sampleChip, pressed && styles.pressed]}
            >
              <Text style={styles.sampleChipText}>{question}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  };

  const renderItem = ({ item }: { item: ChatBubble }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.bubbleRow, isUser ? styles.userRow : styles.assistantRow]}>
        <View style={isUser ? styles.userColumn : styles.assistantColumn}>
          {isUser ? null : <Text style={styles.botName}>{BOT_NAME}</Text>}
          <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
            <Text style={[styles.bubbleText, isUser ? styles.userText : styles.assistantText]}>{item.content}</Text>
          </View>
        </View>
      </View>
    );
  };

  const canSend = inputText.trim().length > 0 && !sending;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader title="문의하기" onBack={onBack} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={[styles.listContent, messages.length === 0 && styles.emptyListContent]}
          onContentSizeChange={scrollToBottom}
          onLayout={scrollToBottom}
          ListFooterComponent={
            <View style={styles.footerArea}>
              {sending ? (
                <View style={[styles.bubbleRow, styles.assistantRow]}>
                  <View style={styles.assistantColumn}>
                    <Text style={styles.botName}>{BOT_NAME}</Text>
                    <View style={[styles.bubble, styles.assistantBubble, styles.typingBubble]}>
                      <ActivityIndicator size="small" color={colors.primary} />
                      <Text style={styles.typingText}>답변 작성 중...</Text>
                    </View>
                  </View>
                </View>
              ) : null}

              {error ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>{error}</Text>
                  {messages.length === 0 ? (
                    <Pressable onPress={onRetryHistory} hitSlop={8}>
                      <Text style={styles.retryText}>다시 시도</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          }
        />

        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="궁금한 점을 입력해 주세요"
            placeholderTextColor={colors.textPlaceholder}
            multiline
            maxLength={500}
            editable={!sending}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="전송"
            disabled={!canSend}
            onPress={() => void handleSubmit()}
            style={({ pressed }) => [
              styles.sendButton,
              !canSend && styles.sendButtonDisabled,
              pressed && canSend && styles.pressed,
            ]}
          >
            <Text style={styles.sendButtonText}>전송</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  flex: {
    flex: 1,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.listTitleLg,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyDescription: {
    ...typography.caption12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  sampleList: {
    width: '100%',
    gap: spacing.sm,
    alignItems: 'center',
  },
  sampleChip: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  sampleChipText: {
    ...typography.label14,
    color: colors.primary,
  },
  bubbleRow: {
    flexDirection: 'row',
    marginVertical: 2,
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  assistantRow: {
    justifyContent: 'flex-start',
  },
  // 말풍선 최대 너비(80%)를 이 묶음이 대신 갖는다
  userColumn: {
    maxWidth: '80%',
    alignItems: 'flex-end',
  },
  assistantColumn: {
    maxWidth: '80%',
    alignItems: 'flex-start',
  },
  botName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 4,
    marginLeft: 4,
  },
  bubble: {
    maxWidth: '100%',
    borderRadius: 16,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md + 2,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: colors.white,
  },
  assistantText: {
    color: colors.textPrimary,
  },
  footerArea: {
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typingText: {
    ...typography.caption12,
    color: colors.textSecondary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.dangerSoft,
    borderRadius: 10,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  errorText: {
    ...typography.caption12,
    color: colors.danger,
    flex: 1,
  },
  retryText: {
    ...typography.label14,
    color: colors.danger,
    marginLeft: spacing.sm,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: colors.backgroundMuted,
    borderRadius: 20,
    paddingHorizontal: spacing.md + 2,
    paddingTop: Platform.OS === 'ios' ? 10 : 8,
    paddingBottom: Platform.OS === 'ios' ? 10 : 8,
    fontSize: 14,
    color: colors.textPrimary,
  },
  sendButton: {
    height: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.textDisabled,
  },
  sendButtonText: {
    ...typography.label14,
    color: colors.white,
  },
  pressed: {
    opacity: 0.7,
  },
});