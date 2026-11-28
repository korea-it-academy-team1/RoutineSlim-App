import { useState } from 'react';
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

import ArrowRight from '@/assets/icons/arrow-right.svg';
import { BackHeader } from '@/components/common/BackHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { colors, radius, spacing, typography } from '@/theme';

import type { ChatTurn } from '../hooks/useInquiryChat';

/** 서버 TEXT 컬럼이지만 AI 에 보내는 질문이라 적당히 자른다 */
const QUESTION_MAX_LENGTH = 500;

/** 기록이 없을 때 눌러 바로 물어볼 수 있는 예시 (서버 안내문에 있는 기능 위주) */
const SUGGESTIONS = ['구독은 어떻게 추가하나요?', '결제 예정일은 어디서 보나요?', '월별 지출은 어디서 확인하나요?'];

type InquiryChatScreenProps = {
  /** 대화 (최신순). 불러오는 중이면 null */
  turns: ChatTurn[] | null;
  loadError?: string;
  onRetryLoad?: () => void;
  /** 예전 기록이 더 있는지 / 불러오는 중인지 */
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  /** 답변을 기다리는 중이면 보내기를 막는다 */
  sending?: boolean;
  onSend: (question: string) => void;
  onRetryTurn: (turn: ChatTurn) => void;
  onBack: () => void;
};

/** 'YYYY-MM-DDTHH:mm:ss' → '2026.11.28 14:05' */
function formatChatTime(dateTime: string) {
  return `${dateTime.slice(0, 10).replace(/-/g, '.')} ${dateTime.slice(11, 16)}`;
}

/** 마이 > 문의하기. AI 챗봇과 대화한다. Figma 시안이 없어 공지사항 화면 톤(배경·카드·primary)을 따른다 */
export function InquiryChatScreen({
  turns,
  loadError,
  onRetryLoad,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  sending = false,
  onSend,
  onRetryTurn,
  onBack,
}: InquiryChatScreenProps) {
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0 && !sending && turns !== null;

  const submit = (question = text) => {
    if (!question.trim() || sending) return;
    onSend(question);
    setText('');
  };

  const renderTurn = ({ item }: { item: ChatTurn }) => (
    <View style={styles.turn}>
      <View style={styles.userRow}>
        <View style={[styles.bubble, styles.userBubble]}>
          <Text style={styles.userText}>{item.question}</Text>
        </View>
      </View>

      {item.error ? (
        <View style={styles.errorRow}>
          <Text style={styles.errorText}>{item.error}</Text>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => onRetryTurn(item)} disabled={sending}>
            <Text style={[styles.retryText, sending && styles.disabledText]}>다시 보내기</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.botRow}>
          <Text style={styles.botName}>루틴슬림 도우미</Text>
          <View style={[styles.bubble, styles.botBubble]}>
            {item.answer === null ? (
              <View style={styles.typing}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.typingText}>답변을 준비하고 있어요</Text>
              </View>
            ) : (
              <Text style={styles.botText}>{item.answer}</Text>
            )}
          </View>
          {item.createdAt ? <Text style={styles.time}>{formatChatTime(item.createdAt)}</Text> : null}
        </View>
      )}
    </View>
  );

  const renderBody = () => {
    if (loadError) {
      return (
        <EmptyState
          title="문의 기록을 불러오지 못했어요"
          description={loadError}
          actionLabel="다시 시도"
          onPressAction={onRetryLoad}
        />
      );
    }
    if (turns === null) return <ActivityIndicator style={styles.loading} color={colors.primary} />;
    if (turns.length === 0) {
      return (
        <View style={styles.intro}>
          <Text style={styles.introTitle}>무엇을 도와드릴까요?</Text>
          <Text style={styles.introBody}>
            루틴슬림 사용법을 AI 도우미가 안내해 드려요.{'\n'}앱 기능과 관계없는 질문에는 답하지 않아요.
          </Text>
          <View style={styles.suggestions}>
            {SUGGESTIONS.map((s) => (
              <Pressable
                key={s}
                accessibilityRole="button"
                onPress={() => submit(s)}
                style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
              >
                <Text style={styles.suggestionText}>{s}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      );
    }

    return (
      <FlatList
        // 최신순 데이터를 뒤집어 그려서 맨 아래가 최신, 위로 올리면 예전 기록을 더 불러온다
        inverted
        data={turns}
        keyExtractor={(t) => t.key}
        renderItem={renderTurn}
        contentContainerStyle={styles.list}
        onEndReached={hasMore ? onLoadMore : undefined}
        onEndReachedThreshold={0.3}
        ListFooterComponent={loadingMore ? <ActivityIndicator style={styles.more} color={colors.primary} /> : undefined}
        keyboardShouldPersistTaps="handled"
      />
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader title="문의하기" onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.flex}>{renderBody()}</View>

        <View style={styles.inputBar}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="궁금한 점을 입력해 주세요"
            placeholderTextColor={colors.textPlaceholder}
            multiline
            maxLength={QUESTION_MAX_LENGTH}
            style={styles.input}
            editable={turns !== null}
            // 웹에서는 Enter 로 보내고 Shift+Enter 로 줄을 바꾼다
            onKeyPress={(e) => {
              const ev = e.nativeEvent as { key: string; shiftKey?: boolean };
              if (Platform.OS === 'web' && ev.key === 'Enter' && !ev.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="보내기"
            disabled={!canSend}
            onPress={() => submit()}
            style={({ pressed }) => [styles.sendButton, !canSend && styles.sendDisabled, pressed && styles.pressed]}
          >
            {sending ? <ActivityIndicator size="small" color={colors.white} /> : <ArrowRight width={18} height={18} />}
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
  loading: {
    paddingVertical: spacing.xxl,
  },
  more: {
    paddingVertical: spacing.md,
  },
  list: {
    gap: spacing.xl,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  turn: {
    gap: spacing.md,
  },
  userRow: {
    alignItems: 'flex-end',
  },
  botRow: {
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.xl,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: radius.sm,
  },
  botBubble: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: radius.sm,
  },
  userText: {
    ...typography.body14,
    color: colors.white,
  },
  botName: {
    ...typography.caption12Bold,
    color: colors.primary,
  },
  botText: {
    ...typography.body14,
    color: colors.textPrimary,
  },
  typing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typingText: {
    ...typography.body13,
    color: colors.textMuted,
  },
  time: {
    ...typography.meta,
    color: colors.textMuted,
  },
  errorRow: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  errorText: {
    ...typography.caption12,
    color: colors.danger,
    textAlign: 'right',
  },
  retryText: {
    ...typography.caption12Bold,
    color: colors.primary,
  },
  disabledText: {
    color: colors.textDisabled,
  },
  intro: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  introTitle: {
    ...typography.sectionTitle,
    color: colors.textTitle,
  },
  introBody: {
    ...typography.body13,
    color: colors.textSecondary,
  },
  suggestions: {
    gap: spacing.sm,
    marginTop: spacing.md,
    alignItems: 'flex-start',
  },
  suggestion: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  suggestionText: {
    ...typography.body13Medium,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.6,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  input: {
    ...typography.formInput,
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.backgroundMuted,
    color: colors.textPrimary,
  },
  sendButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  sendDisabled: {
    backgroundColor: colors.textDisabled,
  },
});
